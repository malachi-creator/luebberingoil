import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { requireOffice } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { gallons, money, pct } from "@/lib/format";

export default async function DashboardPage() {
  const user = await requireOffice();

  const [customers, openOrders, lowTanks, lots, contracts, ticketsToday] =
    await Promise.all([
      prisma.customer.count({ where: { active: true } }),
      prisma.order.count({
        where: { status: { in: ["READY", "DISPATCHED", "IN_PROGRESS", "ON_HOLD"] } },
      }),
      prisma.tank.findMany({
        where: { active: true },
        include: { product: true, site: { include: { customer: true } } },
      }),
      prisma.inventoryLot.findMany({
        include: { product: true, location: true },
      }),
      prisma.contract.findMany({
        where: { active: true },
        include: { customer: true, product: true },
      }),
      prisma.deliveryTicket.count({
        where: {
          createdAt: { gte: new Date(new Date().setHours(0, 0, 0, 0)) },
        },
      }),
    ]);

  const low = lowTanks.filter(
    (t) => (t.currentGallons / t.capacityGallons) * 100 <= t.reorderPercent,
  );

  const plantGallons = lots
    .filter((l) => l.location.type === "PLANT" && l.product.unit === "GALLON")
    .reduce((s, l) => s + l.quantity, 0);

  return (
    <AppShell
      user={user}
      title="Dashboard"
      subtitle="Today’s snapshot of customers, open work, plant fuel, and tank levels."
      actions={
        <Link className={`btn ${low.length > 0 ? "" : "btn-secondary"}`} href="/alerts">
          {low.length === 0
            ? "No low tanks"
            : `${low.length} low tank${low.length === 1 ? "" : "s"}`}
        </Link>
      }
    >
      <div className="stack">
        <div className="grid grid-4">
          <div className="panel stat">
            <span className="label">Active customers</span>
            <span className="value">{customers}</span>
          </div>
          <div className="panel stat">
            <span className="label">Open orders</span>
            <span className="value">{openOrders}</span>
          </div>
          <div className="panel stat">
            <span className="label">Plant fuel on hand</span>
            <span className="value">{gallons(plantGallons, 0)}</span>
          </div>
          <div className="panel stat">
            <span className="label">Tickets today</span>
            <span className="value">{ticketsToday}</span>
          </div>
        </div>

        <div className="grid grid-2">
          <section className="panel stack">
            <div style={{ display: "flex", justifyContent: "space-between", gap: "0.75rem" }}>
              <h2 style={{ margin: 0 }}>
                Low tanks
                {low.length > 0 ? (
                  <>
                    {" "}
                    <Link href="/alerts" className="badge warn">
                      {low.length}
                    </Link>
                  </>
                ) : null}
              </h2>
              <Link className="btn btn-secondary" href="/orders">
                View orders
              </Link>
            </div>
            {low.length === 0 ? (
              <p className="empty">All tanks are above reorder. Nice work.</p>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Customer / tank</th>
                      <th>Product</th>
                      <th>Level</th>
                    </tr>
                  </thead>
                  <tbody>
                    {low.map((t) => {
                      const percent = (t.currentGallons / t.capacityGallons) * 100;
                      return (
                        <tr key={t.id}>
                          <td>
                            <Link href={`/customers/${t.site.customerId}`}>
                              {t.site.customer.name}
                            </Link>
                            <div className="muted">{t.name}</div>
                          </td>
                          <td>{t.product.name}</td>
                          <td>
                            <span className="badge warn">{pct(percent)}</span>{" "}
                            {gallons(t.currentGallons, 0)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="panel stack">
            <h2 style={{ margin: 0 }}>Prepaid gallons remaining</h2>
            {contracts.length === 0 ? (
              <p className="empty">No active prepaid contracts yet.</p>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Customer</th>
                      <th>Contract</th>
                      <th>Remaining</th>
                    </tr>
                  </thead>
                  <tbody>
                    {contracts.map((c) => (
                      <tr key={c.id}>
                        <td>
                          <Link href={`/customers/${c.customerId}`}>{c.customer.name}</Link>
                        </td>
                        <td>
                          {c.name}
                          <div className="muted">{c.product.name}</div>
                        </td>
                        <td>{gallons(c.remainingGallons, 0)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <p className="muted" style={{ margin: 0, fontSize: "0.85rem" }}>
              Physical tank level and prepaid contract gallons are tracked separately.
            </p>
          </section>
        </div>

        <section className="panel">
          <h2 style={{ marginTop: 0 }}>Quick links</h2>
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            <Link className="btn" href="/pricing">
              Update prices
            </Link>
            <Link className="btn btn-secondary" href="/inventory">
              Inventory
            </Link>
            <Link className="btn btn-secondary" href="/dispatch">
              Dispatch board
            </Link>
            <Link className="btn btn-secondary" href="/billing">
              Billing / CSV
            </Link>
          </div>
          <p className="muted" style={{ marginBottom: 0 }}>
            Sample AR on file — Hartmann Farms {money(4200)} of {money(25000)} limit.
          </p>
        </section>
      </div>
    </AppShell>
  );
}
