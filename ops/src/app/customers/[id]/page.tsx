import Link from "next/link";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { requireOffice } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { gallons, money, pct, shortDate } from "@/lib/format";
import { addPrepaidGallonsAction, recordTankReadingAction } from "@/app/actions";

export default async function CustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireOffice();
  const { id } = await params;
  const customer = await prisma.customer.findUnique({
    where: { id },
    include: {
      sites: {
        include: {
          tanks: {
            include: {
              product: true,
              readings: { orderBy: { recordedAt: "desc" }, take: 5 },
            },
          },
        },
      },
      contracts: {
        include: {
          product: true,
          ledgerEntries: { orderBy: { createdAt: "desc" }, take: 10 },
        },
      },
      orders: {
        orderBy: { createdAt: "desc" },
        take: 8,
        include: { lines: { include: { product: true } } },
      },
    },
  });

  if (!customer) notFound();

  return (
    <AppShell
      user={user}
      title={customer.name}
      subtitle={`${customer.accountCode} · Tank levels and prepaid gallons are tracked separately.`}
    >
      <div className="stack">
        <div className="panel">
          <div className="grid grid-3">
            <div className="stat">
              <span className="label">Account</span>
              <span className="value" style={{ fontSize: "1.1rem" }}>
                {customer.accountCode}
              </span>
            </div>
            <div className="stat">
              <span className="label">AR / credit limit</span>
              <span className="value" style={{ fontSize: "1.1rem" }}>
                {money(customer.arBalance)} / {money(customer.creditLimit)}
              </span>
            </div>
            <div className="stat">
              <span className="label">Contact</span>
              <span className="value" style={{ fontSize: "1.1rem" }}>
                {customer.phone || "—"}
              </span>
            </div>
          </div>
        </div>

        {customer.sites.flatMap((site) =>
          site.tanks.map((tank) => {
            const percent = (tank.currentGallons / tank.capacityGallons) * 100;
            const low = percent <= tank.reorderPercent;
            const contract = customer.contracts.find(
              (c) => c.productId === tank.productId && c.active,
            );
            return (
              <section key={tank.id} className="panel stack">
                <div>
                  <h2 style={{ margin: 0 }}>
                    {site.name} — {tank.name}
                  </h2>
                  <p className="muted" style={{ margin: "0.25rem 0 0" }}>
                    {tank.product.name}
                    {site.accessNotes ? ` · ${site.accessNotes}` : ""}
                  </p>
                </div>

                <div className="dual-meters">
                  <div className="meter">
                    <h3>Tank gallons left (physical)</h3>
                    <div className="big">{gallons(tank.currentGallons, 0)}</div>
                    <div className="muted">
                      of {gallons(tank.capacityGallons, 0)} capacity · reorder at{" "}
                      {tank.reorderPercent}%
                    </div>
                    <div className={`bar ${low ? "low" : ""}`}>
                      <span style={{ width: `${Math.min(100, percent)}%` }} />
                    </div>
                    <div style={{ marginTop: "0.35rem" }}>
                      <span className={`badge ${low ? "warn" : "ok"}`}>{pct(percent)} full</span>
                    </div>
                  </div>
                  <div className="meter">
                    <h3>Prepaid gallons left (contract)</h3>
                    <div className="big">
                      {contract ? gallons(contract.remainingGallons, 0) : "None"}
                    </div>
                    <div className="muted">
                      {contract
                        ? `${contract.name} · purchased ${gallons(contract.prepaidGallons, 0)}`
                        : "No active prebuy for this product"}
                    </div>
                  </div>
                </div>

                <div className="grid grid-2">
                  <form action={recordTankReadingAction} className="form">
                    <strong>Record tank reading</strong>
                    <input type="hidden" name="tankId" value={tank.id} />
                    <div className="form-row inline">
                      <div className="form-row">
                        <label>Gallons</label>
                        <input
                          name="gallons"
                          type="number"
                          step="0.1"
                          defaultValue={tank.currentGallons}
                          required
                        />
                      </div>
                      <div className="form-row">
                        <label>Source</label>
                        <select name="source" defaultValue="MANUAL_DIP">
                          <option value="MANUAL_DIP">Manual dip</option>
                          <option value="DRIVER_ESTIMATE">Driver estimate</option>
                          <option value="ATG">ATG</option>
                        </select>
                      </div>
                    </div>
                    <div className="form-row">
                      <label>Notes</label>
                      <input name="notes" placeholder="Optional" />
                    </div>
                    <button className="btn" type="submit">
                      Save reading
                    </button>
                  </form>

                  {contract ? (
                    <form action={addPrepaidGallonsAction} className="form">
                      <strong>Add prepaid gallons</strong>
                      <input type="hidden" name="contractId" value={contract.id} />
                      <div className="form-row">
                        <label>Gallons to add</label>
                        <input name="gallons" type="number" step="1" required />
                      </div>
                      <div className="form-row">
                        <label>Notes</label>
                        <input name="notes" placeholder="Deposit / top-up" />
                      </div>
                      <button className="btn btn-secondary" type="submit">
                        Credit prepaid ledger
                      </button>
                    </form>
                  ) : (
                    <div className="muted">No prepaid contract on this product.</div>
                  )}
                </div>

                <div className="grid grid-2">
                  <div>
                    <h3>Recent tank readings</h3>
                    <ul>
                      {tank.readings.map((r) => (
                        <li key={r.id}>
                          {shortDate(r.recordedAt)} — {gallons(r.gallons, 0)} ({r.source})
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3>Prepaid ledger</h3>
                    {contract ? (
                      <ul>
                        {contract.ledgerEntries.map((e) => (
                          <li key={e.id}>
                            {shortDate(e.createdAt)} — {e.type}: {e.gallons} → bal{" "}
                            {gallons(e.balanceAfter, 0)}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="muted">—</p>
                    )}
                  </div>
                </div>
              </section>
            );
          }),
        )}

        <section className="panel">
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <h2 style={{ margin: 0 }}>Recent orders</h2>
            <Link className="btn" href={`/orders?customerId=${customer.id}`}>
              New order
            </Link>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Status</th>
                  <th>Lines</th>
                </tr>
              </thead>
              <tbody>
                {customer.orders.map((o) => (
                  <tr key={o.id}>
                    <td>{o.orderNumber}</td>
                    <td>
                      <span className={`badge ${o.creditHold ? "danger" : ""}`}>{o.status}</span>
                    </td>
                    <td>
                      {o.lines
                        .map((l) => `${l.product.name} ${gallons(l.plannedGallons, 0)}`)
                        .join(", ")}
                    </td>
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
