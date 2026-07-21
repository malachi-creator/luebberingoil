import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { CreateLowTankOrdersForm } from "@/components/CreateLowTankOrdersForm";
import { requireOffice } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { gallons, pct } from "@/lib/format";

export default async function AlertsPage() {
  const user = await requireOffice();

  const tanks = await prisma.tank.findMany({
    where: { active: true },
    include: {
      product: true,
      site: { include: { customer: true } },
    },
    orderBy: { name: "asc" },
  });

  const low = tanks
    .map((t) => {
      const percentFull = (t.currentGallons / t.capacityGallons) * 100;
      return { ...t, percentFull };
    })
    .filter((t) => t.percentFull <= t.reorderPercent)
    .sort((a, b) => a.percentFull - b.percentFull);

  return (
    <AppShell
      user={user}
      title="Low-tank alerts"
      subtitle="Tanks at or below their reorder threshold."
      actions={low.length > 0 ? <CreateLowTankOrdersForm /> : undefined}
    >
      <div className="stack">
        {low.length === 0 ? (
          <div className="empty">
            <strong style={{ color: "var(--text)" }}>All tanks look healthy</strong>
            <p style={{ margin: "0.4rem 0 0" }}>
              Nothing is at or below reorder right now. When levels drop, they will show up here so
              you can auto-create delivery orders.
            </p>
          </div>
        ) : (
          <>
            <div className="panel" style={{ display: "flex", justifyContent: "space-between", gap: "1rem", flexWrap: "wrap", alignItems: "center" }}>
              <div>
                <strong>
                  {low.length} tank{low.length === 1 ? "" : "s"} need attention
                </strong>
                <p className="muted" style={{ margin: "0.25rem 0 0" }}>
                  Create will-call orders for every low tank that does not already have an open
                  order.
                </p>
              </div>
              <CreateLowTankOrdersForm />
            </div>

            <div className="panel table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Site / tank</th>
                    <th>Product</th>
                    <th>% full</th>
                    <th>Gallons left</th>
                    <th>Reorder at</th>
                  </tr>
                </thead>
                <tbody>
                  {low.map((t) => (
                    <tr key={t.id}>
                      <td>
                        <Link href={`/customers/${t.site.customerId}`}>
                          <strong>{t.site.customer.name}</strong>
                        </Link>
                        <div className="muted">{t.site.customer.accountCode}</div>
                      </td>
                      <td>
                        {t.site.name}
                        <div className="muted">{t.name}</div>
                      </td>
                      <td>
                        {t.product.name}
                        <div className="muted">{t.product.sku}</div>
                      </td>
                      <td>
                        <span className="badge warn">{pct(t.percentFull)}</span>
                      </td>
                      <td>{gallons(t.currentGallons, 0)}</td>
                      <td>{pct(t.reorderPercent)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
