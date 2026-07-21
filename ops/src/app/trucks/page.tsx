import { AppShell } from "@/components/AppShell";
import { requireOffice } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { gallons, shortDate } from "@/lib/format";
import { endShiftAction } from "@/app/actions";

export default async function TrucksPage() {
  const user = await requireOffice();
  const trucks = await prisma.truck.findMany({
    where: { active: true },
    include: {
      compartments: { include: { product: true } },
      driver: { include: { user: true } },
      shifts: {
        where: { endedAt: null },
        include: { driverUser: true, tickets: true },
      },
      locations: { include: { lots: { include: { product: true } } } },
    },
  });

  const recentShifts = await prisma.shift.findMany({
    orderBy: { startedAt: "desc" },
    take: 10,
    include: { driverUser: true, truck: true, tickets: true },
  });

  return (
    <AppShell
      user={user}
      title="Trucks & shifts"
      subtitle="Compartment levels, open shifts, and end-of-day balance."
    >
      <div className="stack">
        {trucks.map((t) => {
          const openShift = t.shifts[0];
          return (
            <section key={t.id} className="panel stack">
              <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem" }}>
                <div>
                  <h2 style={{ margin: 0 }}>
                    {t.unitNumber} — {t.name}
                  </h2>
                  <p className="muted" style={{ margin: "0.25rem 0 0" }}>
                    Driver: {t.driver?.user.name || "Unassigned"}
                  </p>
                </div>
                {openShift ? (
                  <span className="badge ok">Shift open · {openShift.driverUser.name}</span>
                ) : (
                  <span className="badge">No open shift</span>
                )}
              </div>

              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Compartment</th>
                      <th>Product</th>
                      <th>On board</th>
                      <th>Capacity</th>
                    </tr>
                  </thead>
                  <tbody>
                    {t.compartments.map((c) => (
                      <tr key={c.id}>
                        <td>{c.label}</td>
                        <td>{c.product?.name || "—"}</td>
                        <td>{gallons(c.currentGallons, 0)}</td>
                        <td>{gallons(c.capacityGallons, 0)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {openShift ? (
                <form action={endShiftAction} className="form">
                  <input type="hidden" name="shiftId" value={openShift.id} />
                  <strong>Close shift / truck balance</strong>
                  <div className="form-row">
                    <label>End notes</label>
                    <input name="endNotes" placeholder="Ending dips, etc." />
                  </div>
                  <div className="form-row">
                    <label>Variance notes</label>
                    <input name="varianceNotes" />
                  </div>
                  <label style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                    <input type="checkbox" name="balanced" defaultChecked /> Mark balanced
                  </label>
                  <button className="btn btn-secondary" type="submit">
                    End shift
                  </button>
                </form>
              ) : null}
            </section>
          );
        })}

        <section className="panel stack">
          <h2 style={{ margin: 0 }}>Recent shifts</h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Started</th>
                  <th>Ended</th>
                  <th>Driver</th>
                  <th>Truck</th>
                  <th>Tickets</th>
                  <th>Balanced</th>
                </tr>
              </thead>
              <tbody>
                {recentShifts.map((s) => (
                  <tr key={s.id}>
                    <td>{shortDate(s.startedAt)}</td>
                    <td>{s.endedAt ? shortDate(s.endedAt) : "Open"}</td>
                    <td>{s.driverUser.name}</td>
                    <td>{s.truck.unitNumber}</td>
                    <td>{s.tickets.length}</td>
                    <td>{s.balanced ? "Yes" : "No"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
