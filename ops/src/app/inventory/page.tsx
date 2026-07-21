import { AppShell } from "@/components/AppShell";
import { requireOffice } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { gallons, shortDate } from "@/lib/format";
import {
  adjustInventoryAction,
  loadTruckAction,
  purchaseBolAction,
} from "@/app/actions";

export default async function InventoryPage() {
  const user = await requireOffice();
  const [locations, lots, products, movements, trucks] = await Promise.all([
    prisma.inventoryLocation.findMany({
      where: { active: true },
      include: { truck: true },
      orderBy: { name: "asc" },
    }),
    prisma.inventoryLot.findMany({
      include: { product: true, location: true },
      orderBy: [{ location: { name: "asc" } }, { product: { name: "asc" } }],
    }),
    prisma.product.findMany({ where: { active: true }, orderBy: { name: "asc" } }),
    prisma.inventoryMovement.findMany({
      include: { product: true, fromLocation: true, toLocation: true },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
    prisma.truck.findMany({
      where: { active: true },
      include: { locations: true, compartments: { include: { product: true } } },
    }),
  ]);

  const plantLocations = locations.filter((l) => l.type === "PLANT" || l.type === "WAREHOUSE");
  const truckLocations = locations.filter((l) => l.type === "TRUCK");

  return (
    <AppShell
      user={user}
      title="Inventory"
      subtitle="Plant lots, truck loads, adjustments, and recent movements."
    >
      <div className="stack">
        <section className="panel stack">
          <h2 style={{ margin: 0 }}>On hand by location</h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Location</th>
                  <th>Type</th>
                  <th>Product</th>
                  <th>Quantity</th>
                </tr>
              </thead>
              <tbody>
                {lots.map((lot) => (
                  <tr key={lot.id}>
                    <td>{lot.location.name}</td>
                    <td>{lot.location.type}</td>
                    <td>{lot.product.name}</td>
                    <td>
                      {lot.product.unit === "GALLON"
                        ? gallons(lot.quantity, 0)
                        : lot.quantity}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <div className="grid grid-3">
          <form action={purchaseBolAction} className="panel form">
            <h3 style={{ margin: 0 }}>Purchase / BOL in</h3>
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
              <label>To location</label>
              <select name="toLocationId" required>
                {plantLocations.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-row">
              <label>Quantity</label>
              <input name="quantity" type="number" step="0.1" required />
            </div>
            <div className="form-row">
              <label>BOL number</label>
              <input name="bolNumber" />
            </div>
            <div className="form-row">
              <label>Reason / notes</label>
              <input name="reason" />
            </div>
            <button className="btn" type="submit">
              Post BOL
            </button>
          </form>

          <form action={loadTruckAction} className="panel form">
            <h3 style={{ margin: 0 }}>Load plant → truck</h3>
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
              <label>From plant</label>
              <select name="fromLocationId" required>
                {plantLocations.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-row">
              <label>To truck location</label>
              <select name="toLocationId" required>
                {truckLocations.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-row">
              <label>Truck (compartment sync)</label>
              <select name="truckId" defaultValue="">
                <option value="">—</option>
                {trucks.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.unitNumber}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-row">
              <label>Quantity</label>
              <input name="quantity" type="number" step="0.1" required />
            </div>
            <button className="btn" type="submit">
              Load truck
            </button>
          </form>

          <form action={adjustInventoryAction} className="panel form">
            <h3 style={{ margin: 0 }}>Adjustment</h3>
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
              <label>Location</label>
              <select name="locationId" required>
                {locations.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-row">
              <label>Quantity delta (+/-)</label>
              <input name="quantityDelta" type="number" step="0.1" required />
            </div>
            <div className="form-row">
              <label>Reason</label>
              <input name="reason" required placeholder="Dip variance, spill, etc." />
            </div>
            <button className="btn btn-secondary" type="submit">
              Post adjustment
            </button>
          </form>
        </div>

        <section className="panel stack">
          <h2 style={{ margin: 0 }}>Truck compartments</h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Truck</th>
                  <th>Compartment</th>
                  <th>Product</th>
                  <th>On board</th>
                  <th>Capacity</th>
                </tr>
              </thead>
              <tbody>
                {trucks.flatMap((t) =>
                  t.compartments.map((c) => (
                    <tr key={c.id}>
                      <td>{t.unitNumber}</td>
                      <td>{c.label}</td>
                      <td>{c.product?.name || "—"}</td>
                      <td>{gallons(c.currentGallons, 0)}</td>
                      <td>{gallons(c.capacityGallons, 0)}</td>
                    </tr>
                  )),
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="panel stack">
          <h2 style={{ margin: 0 }}>Recent movements</h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>When</th>
                  <th>Type</th>
                  <th>Product</th>
                  <th>Qty</th>
                  <th>From → To</th>
                  <th>Ref</th>
                </tr>
              </thead>
              <tbody>
                {movements.map((m) => (
                  <tr key={m.id}>
                    <td>{shortDate(m.createdAt)}</td>
                    <td>{m.type}</td>
                    <td>{m.product.name}</td>
                    <td>{m.quantity}</td>
                    <td>
                      {m.fromLocation?.name || "—"} → {m.toLocation?.name || "—"}
                    </td>
                    <td>{m.bolNumber || m.reason || "—"}</td>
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
