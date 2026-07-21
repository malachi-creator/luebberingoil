import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { requireOffice } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { gallons, money, shortDate } from "@/lib/format";
import { createOrderAction, releaseCreditHoldAction } from "@/app/actions";

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ customerId?: string }>;
}) {
  const user = await requireOffice();
  const sp = await searchParams;

  const [orders, customers, products, tanks] = await Promise.all([
    prisma.order.findMany({
      include: {
        customer: true,
        lines: { include: { product: true, tank: true } },
        tickets: true,
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    prisma.customer.findMany({ where: { active: true }, orderBy: { name: "asc" } }),
    prisma.product.findMany({ where: { active: true, unit: "GALLON" }, orderBy: { name: "asc" } }),
    prisma.tank.findMany({
      where: { active: true },
      include: { site: { include: { customer: true } }, product: true },
    }),
  ]);

  return (
    <AppShell
      user={user}
      title="Orders"
      subtitle="Create will-call or office orders. If AR is over the credit limit, the order goes on hold until a manager releases it."
    >
      <div className="stack">
        <form action={createOrderAction} className="panel form">
          <h2 style={{ margin: 0 }}>New will-call / office order</h2>
          <p className="muted" style={{ margin: 0 }}>
            Prices are snapshotted when you create the order. Check bypass only when a manager
            approves shipping past the credit limit.
          </p>
          <div className="form-row inline">
            <div className="form-row">
              <label>Customer</label>
              <select name="customerId" required defaultValue={sp.customerId || ""}>
                <option value="" disabled>
                  Select customer
                </option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.accountCode})
                  </option>
                ))}
              </select>
            </div>
            <div className="form-row">
              <label>Product</label>
              <select name="productId" required>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="form-row inline">
            <div className="form-row">
              <label>Tank (optional)</label>
              <select name="tankId" defaultValue="">
                <option value="">—</option>
                {tanks.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.site.customer.name} / {t.name} ({t.product.sku})
                  </option>
                ))}
              </select>
            </div>
            <div className="form-row">
              <label>Planned gallons</label>
              <input name="plannedGallons" type="number" step="1" required defaultValue={500} />
            </div>
          </div>
          <div className="form-row">
            <label>Notes</label>
            <input name="notes" placeholder="Gate codes, timing, etc." />
          </div>
          <label style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
            <input type="checkbox" name="bypassCredit" /> Bypass credit hold (manager override)
          </label>
          <button className="btn" type="submit">
            Create order
          </button>
        </form>

        <section className="panel stack">
          <h2 style={{ margin: 0 }}>Order queue</h2>
          {orders.length === 0 ? (
            <p className="empty">No orders yet. Create one above to get started.</p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Customer</th>
                    <th>Source</th>
                    <th>Status</th>
                    <th>Lines / price</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id}>
                      <td>
                        {o.orderNumber}
                        <div className="muted">{shortDate(o.createdAt)}</div>
                      </td>
                      <td>{o.customer.name}</td>
                      <td>{o.source}</td>
                      <td>
                        <span
                          className={`badge ${o.creditHold ? "danger" : o.status === "COMPLETED" ? "ok" : ""}`}
                        >
                          {o.status}
                        </span>
                      </td>
                      <td>
                        {o.lines.map((l) => (
                          <div key={l.id}>
                            {l.product.name}: {gallons(l.plannedGallons, 0)} @ {money(l.unitPrice)}
                            {l.deliveryFee ? ` + ${money(l.deliveryFee)} fee` : ""}
                          </div>
                        ))}
                      </td>
                    <td>
                      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", alignItems: "center" }}>
                        {o.tickets.map((t) => (
                          <Link
                            key={t.id}
                            className="btn btn-secondary"
                            href={`/tickets/${t.id}/print`}
                            style={{ padding: "0.35rem 0.65rem", fontSize: "0.85rem" }}
                          >
                            Print {t.ticketNumber}
                          </Link>
                        ))}
                        {o.creditHold ? (
                          <form action={releaseCreditHoldAction}>
                            <input type="hidden" name="orderId" value={o.id} />
                            <button className="btn btn-secondary" type="submit">
                              Release hold
                            </button>
                          </form>
                        ) : null}
                      </div>
                    </td>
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
