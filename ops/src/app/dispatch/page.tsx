import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { requireOffice } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { gallons, shortDate } from "@/lib/format";
import { dispatchOrderAction } from "@/app/actions";

export default async function DispatchPage() {
  const user = await requireOffice();

  const [readyOrders, dispatched, drivers, trucks] = await Promise.all([
    prisma.order.findMany({
      where: { status: "READY", creditHold: false },
      include: {
        customer: true,
        lines: { include: { product: true, tank: { include: { site: true } } } },
      },
      orderBy: { createdAt: "asc" },
    }),
    prisma.order.findMany({
      where: { status: { in: ["DISPATCHED", "IN_PROGRESS"] } },
      include: {
        customer: true,
        truck: true,
        tickets: true,
        lines: { include: { product: true } },
      },
      orderBy: { stopSequence: "asc" },
    }),
    prisma.user.findMany({
      where: { role: "DRIVER", active: true },
      include: { driverProfile: { include: { truck: true } } },
    }),
    prisma.truck.findMany({
      where: { active: true },
      include: { compartments: { include: { product: true } } },
    }),
  ]);

  return (
    <AppShell
      user={user}
      title="Dispatch board"
      subtitle="Assign a driver and truck to each READY order, then watch stops that are on the road."
    >
      <div className="stack">
        <section className="panel stack">
          <h2 style={{ margin: 0 }}>Ready to dispatch</h2>
          {readyOrders.length === 0 ? (
            <p className="empty">
              Nothing waiting to assign. Create an order from Orders, or wait for tank-threshold
              autos to land here as READY.
            </p>
          ) : (
            readyOrders.map((o) => (
              <div key={o.id} className="driver-card stack" style={{ boxShadow: "none" }}>
                <div>
                  <strong>{o.orderNumber}</strong> — {o.customer.name}
                  <div className="muted">
                    {o.lines
                      .map(
                        (l) =>
                          `${l.product.name} ${gallons(l.plannedGallons, 0)}${
                            l.tank ? ` → ${l.tank.name}` : ""
                          }`,
                      )
                      .join(" · ")}
                  </div>
                </div>
                <form action={dispatchOrderAction} className="form">
                  <input type="hidden" name="orderId" value={o.id} />
                  <div className="form-row inline">
                    <div className="form-row">
                      <label>Driver</label>
                      <select name="driverUserId" required>
                        {drivers.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.name}
                            {d.driverProfile?.truck
                              ? ` (${d.driverProfile.truck.unitNumber})`
                              : ""}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="form-row">
                      <label>Truck</label>
                      <select
                        name="truckId"
                        required
                        defaultValue={drivers[0]?.driverProfile?.truckId || trucks[0]?.id}
                      >
                        {trucks.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.unitNumber} —{" "}
                            {t.compartments
                              .map(
                                (c) =>
                                  `${c.label}:${c.currentGallons}${c.product ? ` ${c.product.sku}` : ""}`,
                              )
                              .join(", ")}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="form-row">
                      <label>Stop #</label>
                      <input name="stopSequence" type="number" defaultValue={1} />
                    </div>
                  </div>
                  <button className="btn" type="submit">
                    Assign & create ticket
                  </button>
                </form>
              </div>
            ))
          )}
        </section>

        <section className="panel stack">
          <h2 style={{ margin: 0 }}>On the road</h2>
          {dispatched.length === 0 ? (
            <p className="empty">No dispatched or in-progress stops right now.</p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Stop</th>
                    <th>Order</th>
                    <th>Customer</th>
                    <th>Truck</th>
                    <th>Ticket</th>
                    <th>Scheduled</th>
                  </tr>
                </thead>
                <tbody>
                  {dispatched.map((o) => (
                    <tr key={o.id}>
                      <td>{o.stopSequence ?? "—"}</td>
                      <td>{o.orderNumber}</td>
                      <td>{o.customer.name}</td>
                      <td>{o.truck?.unitNumber || "—"}</td>
                      <td>
                      {o.tickets[0] ? (
                        <Link href={`/tickets/${o.tickets[0].id}/print`}>
                          {o.tickets[0].ticketNumber} · Print
                        </Link>
                      ) : (
                        "—"
                      )}
                    </td>
                      <td>{shortDate(o.scheduledFor)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
