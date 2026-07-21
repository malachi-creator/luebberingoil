import Image from "next/image";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { gallons } from "@/lib/format";
import { startShiftAction, logoutAction } from "@/app/actions";
import { DriverTicketForm } from "@/components/DriverTicketForm";

export default async function DriverPage() {
  const user = await requireUser(["DRIVER", "ADMIN"]);

  const driver = await prisma.driver.findUnique({
    where: { userId: user.id },
    include: { truck: { include: { compartments: { include: { product: true } } } } },
  });

  const openShift = await prisma.shift.findFirst({
    where: { driverUserId: user.id, endedAt: null },
    include: { truck: true },
  });

  const tickets = await prisma.deliveryTicket.findMany({
    where: {
      driverUserId: user.id,
      status: { in: ["PENDING", "IN_PROGRESS"] },
    },
    include: {
      order: { include: { customer: true } },
      lines: {
        include: {
          product: true,
          tank: { include: { site: true } },
        },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  const trucks = await prisma.truck.findMany({ where: { active: true } });

  return (
    <div className="driver-shell stack">
      <header className="driver-top">
        <div className="brand-mini">
          <Image src="/logo-loc.png" alt="Luebbering Oil" width={40} height={37} priority />
          <div>
            <strong>LOC Driver</strong>
            <div style={{ fontSize: "0.85rem", opacity: 0.85 }}>{user.name}</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
          {user.role !== "DRIVER" ? (
            <Link className="btn btn-ghost" href="/">
              Office
            </Link>
          ) : null}
          <form action={logoutAction}>
            <button className="btn btn-ghost" type="submit">
              Sign out
            </button>
          </form>
        </div>
      </header>

      <section className="driver-card stack">
        <h2 style={{ margin: 0 }}>Shift</h2>
        {openShift ? (
          <p style={{ margin: 0 }}>
            Open on <strong>{openShift.truck.unitNumber}</strong> since{" "}
            {openShift.startedAt.toLocaleString()}
          </p>
        ) : (
          <form action={startShiftAction} className="form">
            <div className="form-row">
              <label>Select your truck</label>
              <select
                name="truckId"
                required
                defaultValue={driver?.truckId || trucks[0]?.id}
              >
                {trucks.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.unitNumber} — {t.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-row">
              <label>Start notes (optional)</label>
              <input name="startNotes" placeholder="Starting inventory OK" />
            </div>
            <button className="btn btn-lg" type="submit">
              Start shift
            </button>
          </form>
        )}

        {driver?.truck ? (
          <div>
            <strong>Truck inventory</strong>
            <ul style={{ margin: "0.35rem 0 0", paddingLeft: "1.2rem" }}>
              {driver.truck.compartments.map((c) => (
                <li key={c.id}>
                  {c.label}: {c.product?.name || "Empty"} — {gallons(c.currentGallons, 0)}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </section>

      <section className="stack">
        <h2 style={{ margin: 0 }}>Today&apos;s stops</h2>
        {tickets.length === 0 ? (
          <div className="empty">
            <strong style={{ display: "block", color: "var(--text)", marginBottom: "0.35rem" }}>
              No deliveries assigned
            </strong>
            When dispatch assigns tickets to you, they&apos;ll show up here.
          </div>
        ) : (
          tickets.map((ticket) => (
            <div key={ticket.id} className="driver-card stack">
              <div style={{ display: "flex", justifyContent: "space-between", gap: "0.75rem", alignItems: "baseline" }}>
                <span className="muted" style={{ fontSize: "0.9rem" }}>
                  Ticket {ticket.ticketNumber}
                </span>
                <Link
                  className="btn btn-secondary"
                  href={`/tickets/${ticket.id}/print`}
                  style={{ padding: "0.4rem 0.75rem", fontSize: "0.85rem" }}
                >
                  Print
                </Link>
              </div>
              <DriverTicketForm
                ticket={{
                  id: ticket.id,
                  ticketNumber: ticket.ticketNumber,
                  status: ticket.status,
                  order: {
                    customer: { name: ticket.order.customer.name },
                    notes: ticket.order.notes,
                  },
                  lines: ticket.lines.map((l) => ({
                    id: l.id,
                    plannedGallons: l.plannedGallons,
                    product: { name: l.product.name },
                    tank: l.tank
                      ? {
                          name: l.tank.name,
                          site: {
                            name: l.tank.site.name,
                            accessNotes: l.tank.site.accessNotes,
                          },
                        }
                      : null,
                  })),
                }}
              />
            </div>
          ))
        )}
      </section>
    </div>
  );
}
