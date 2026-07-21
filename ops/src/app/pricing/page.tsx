import { AppShell } from "@/components/AppShell";
import { requireOffice } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { priceSheet } from "@/lib/pricing";
import { money, shortDate } from "@/lib/format";
import {
  createBasePriceAction,
  createPriceRuleAction,
  createProductAction,
} from "@/app/actions";

export default async function PricingPage() {
  const user = await requireOffice();
  const [sheet, rules, customers, products] = await Promise.all([
    priceSheet(),
    prisma.priceRule.findMany({
      where: { active: true },
      include: { product: true, customer: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.customer.findMany({ where: { active: true }, orderBy: { name: "asc" } }),
    prisma.product.findMany({ where: { active: true }, orderBy: { name: "asc" } }),
  ]);

  const today = new Date().toISOString().slice(0, 10);

  return (
    <AppShell
      user={user}
      title="Price catalog"
      subtitle="Base rack sheet, customer rules, and delivery fees."
    >
      <div className="stack">
        <section className="panel stack">
          <h2 style={{ margin: 0 }}>Today&apos;s base / rack sheet</h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>SKU</th>
                  <th>Product</th>
                  <th>Unit</th>
                  <th>Base price</th>
                </tr>
              </thead>
              <tbody>
                {sheet.map((p) => (
                  <tr key={p.id}>
                    <td>{p.sku}</td>
                    <td>{p.name}</td>
                    <td>{p.unit}</td>
                    <td>{money(p.basePrice)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <div className="grid grid-2">
          <form action={createBasePriceAction} className="panel form">
            <h3 style={{ margin: 0 }}>Set base price</h3>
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
            <div className="form-row inline">
              <div className="form-row">
                <label>Price / unit</label>
                <input name="pricePerUnit" type="number" step="0.0001" required />
              </div>
              <div className="form-row">
                <label>Effective on</label>
                <input name="effectiveOn" type="date" defaultValue={today} required />
              </div>
            </div>
            <button className="btn" type="submit">
              Save base price
            </button>
          </form>

          <form action={createPriceRuleAction} className="panel form">
            <h3 style={{ margin: 0 }}>Customer / zone price rule</h3>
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
            <div className="form-row">
              <label>Customer (optional)</label>
              <select name="customerId" defaultValue="">
                <option value="">All / zone</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-row inline">
              <div className="form-row">
                <label>Rule type</label>
                <select name="ruleType" defaultValue="RACK_PLUS">
                  <option value="RACK_PLUS">Rack + markup</option>
                  <option value="FIXED">Fixed</option>
                </select>
              </div>
              <div className="form-row">
                <label>Zone</label>
                <input name="zone" placeholder="e.g. Mid-MO" />
              </div>
            </div>
            <div className="form-row inline">
              <div className="form-row">
                <label>Markup</label>
                <input name="markup" type="number" step="0.0001" defaultValue="0.15" />
              </div>
              <div className="form-row">
                <label>Fixed price</label>
                <input name="fixedPrice" type="number" step="0.0001" />
              </div>
            </div>
            <div className="form-row">
              <label>Delivery fee</label>
              <input name="deliveryFee" type="number" step="0.01" defaultValue="25" />
            </div>
            <button className="btn" type="submit">
              Save price rule
            </button>
          </form>
        </div>

        <section className="panel stack">
          <h2 style={{ margin: 0 }}>Active price rules</h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Customer / zone</th>
                  <th>Type</th>
                  <th>Terms</th>
                  <th>From</th>
                </tr>
              </thead>
              <tbody>
                {rules.map((r) => (
                  <tr key={r.id}>
                    <td>{r.product.name}</td>
                    <td>{r.customer?.name || r.zone || "General"}</td>
                    <td>{r.ruleType}</td>
                    <td>
                      {r.ruleType === "FIXED"
                        ? money(r.fixedPrice ?? 0)
                        : `+${money(r.markup)}`}{" "}
                      · fee {money(r.deliveryFee)}
                    </td>
                    <td>{shortDate(r.effectiveFrom)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <form action={createProductAction} className="panel form" style={{ maxWidth: 520 }}>
          <h3 style={{ margin: 0 }}>Add product</h3>
          <div className="form-row inline">
            <div className="form-row">
              <label>SKU</label>
              <input name="sku" required />
            </div>
            <div className="form-row">
              <label>Unit</label>
              <select name="unit" defaultValue="GALLON">
                <option value="GALLON">Gallon</option>
                <option value="EACH">Each</option>
              </select>
            </div>
          </div>
          <div className="form-row">
            <label>Name</label>
            <input name="name" required />
          </div>
          <button className="btn btn-secondary" type="submit">
            Add product
          </button>
        </form>
      </div>
    </AppShell>
  );
}
