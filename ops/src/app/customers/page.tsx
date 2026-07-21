import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { requireOffice } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { gallons, money, pct } from "@/lib/format";

export default async function CustomersPage() {
  const user = await requireOffice();
  const customers = await prisma.customer.findMany({
    where: { active: true },
    include: {
      sites: { include: { tanks: { include: { product: true } } } },
      contracts: { where: { active: true }, include: { product: true } },
    },
    orderBy: { name: "asc" },
  });

  return (
    <AppShell
      user={user}
      title="Customers"
      subtitle="Active accounts with tank gallons left and prepaid contract balances."
      actions={
        <Link className="btn" href="/import">
          Import CSV
        </Link>
      }
    >
      <div className="panel table-wrap">
        <table>
          <thead>
            <tr>
              <th>Account</th>
              <th>Credit</th>
              <th>Tank gallons left</th>
              <th>Prepaid gallons left</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((c) => {
              const tanks = c.sites.flatMap((s) => s.tanks);
              const over = c.arBalance > c.creditLimit;
              return (
                <tr key={c.id}>
                  <td>
                    <Link href={`/customers/${c.id}`}>
                      <strong>{c.name}</strong>
                    </Link>
                    <div className="muted">
                      {c.accountCode} · {c.phone || "No phone"}
                    </div>
                  </td>
                  <td>
                    {money(c.arBalance)} / {money(c.creditLimit)}
                    {over ? (
                      <div>
                        <span className="badge danger">Credit hold risk</span>
                      </div>
                    ) : (
                      <div>
                        <span className="badge ok">OK</span>
                      </div>
                    )}
                  </td>
                  <td>
                    {tanks.length === 0 ? (
                      <span className="muted">No tanks</span>
                    ) : (
                      tanks.map((t) => {
                        const p = (t.currentGallons / t.capacityGallons) * 100;
                        const low = p <= t.reorderPercent;
                        return (
                          <div key={t.id} style={{ marginBottom: "0.35rem" }}>
                            {t.name}: {gallons(t.currentGallons, 0)}{" "}
                            <span className={`badge ${low ? "warn" : "ok"}`}>{pct(p)}</span>
                          </div>
                        );
                      })
                    )}
                  </td>
                  <td>
                    {c.contracts.length === 0 ? (
                      <span className="muted">No prepaid contract</span>
                    ) : (
                      c.contracts.map((ct) => (
                        <div key={ct.id}>
                          {ct.product.name}: {gallons(ct.remainingGallons, 0)}
                        </div>
                      ))
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </AppShell>
  );
}
