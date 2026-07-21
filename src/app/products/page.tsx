import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";

export const metadata: Metadata = {
  title: "Products & Services",
  description:
    "Gasoline, diesel, lubricants, DEF, and specialty petroleum products from Luebbering Oil Company.",
};

const lubricants = [
  {
    name: "AW Hydraulic Oil",
    grades: "32, 46, 48, 68",
    sizes: "5 gal. bucket · 55 gal. drum",
  },
  {
    name: "AW Hydraulic Oil",
    grades: "10W-30",
    sizes: "5 gal. · 55 gal. drum",
  },
  {
    name: "Synthetic DEXOS",
    grades: "5W-20",
    sizes: "1.5 gal. · 3 gal. · 55 gal. drum",
  },
  {
    name: "Synthetic DEXOS",
    grades: "5W-30",
    sizes: "3 gal. · 55 gal. drum",
  },
  {
    name: "DEXRON / MERCON ATF",
    grades: "Automatic transmission fluid",
    sizes: "3 gal. · 55 gal. drum",
  },
  {
    name: "Fleet SHD Diesel Engine Oil",
    grades: "10WT, 30WT, 40WT, 50WT, 15W-40",
    sizes: "3, 5, 6 gal. · 55 gal. drum",
  },
  {
    name: "Superior 5",
    grades: "W20, W30",
    sizes: "3 gal. · 55 gal. drum",
  },
  {
    name: "Superior 10",
    grades: "W30, W40",
    sizes: "3 gal. · 55 gal. drum",
  },
  {
    name: "Superior HD #30",
    grades: "Heavy duty",
    sizes: "3 gal. · 55 gal. drum",
  },
  {
    name: "Universal Tractor Fluid",
    grades: "UTF",
    sizes: "5 gal. · 6 gal. · 55 gal. drum",
  },
  {
    name: "MP Gear Lube",
    grades: "80W-90",
    sizes: "3, 5, 6, 16 gal. · 55 gal. drum",
  },
  {
    name: "MP Gear Lube",
    grades: "85W-140",
    sizes: "5 gal. · 55 gal.",
  },
  {
    name: "Independent EP Gear Oils",
    grades: "Extreme pressure",
    sizes: "5 gal. · 55 gal.",
  },
  {
    name: "Phillips Synthetic Philguard",
    grades: "75W-90",
    sizes: "5 gal.",
  },
];

export default function ProductsPage() {
  return (
    <>
      <PageHero
        title="Gasoline, diesel & lubricants"
        description="Quality petroleum products for farms, fleets, shops, and residential customers — including J.D. Streett lubricants."
        imageSrc="https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&w=2400&q=80"
        imageAlt="Mechanic working with lubricants and automotive fluids"
      />

      <section className="section">
        <div className="wrap">
          <div className="eyebrow">Fuel Delivery</div>
          <h2>Commercial and residential fuel</h2>
          <p className="lead" style={{ marginBottom: "1.5rem" }}>
            We deliver gasoline and diesel fuel across Mid-Missouri, with
            lubricants, DEF, and other specialty products available to keep your
            equipment running.
          </p>
          <div className="product-list">
            <div className="product-row">
              <strong>Gasoline</strong>
              <span>Commercial &amp; residential</span>
              <span>Delivery available</span>
            </div>
            <div className="product-row">
              <strong>Diesel Fuel</strong>
              <span>On-road &amp; off-road</span>
              <span>Farms, fleets, job sites</span>
            </div>
            <div className="product-row">
              <strong>DEF &amp; Specialty</strong>
              <span>Supporting fluids</span>
              <span>Ask about availability</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-muted">
        <div className="wrap">
          <div className="eyebrow">Lubricants</div>
          <h2>J.D. Streett quality petroleum products</h2>
          <p className="lead" style={{ marginBottom: "1.75rem" }}>
            Packaged and bulk options for engines, hydraulics, transmissions,
            gearboxes, and agricultural equipment.
          </p>
          <div className="product-list">
            {lubricants.map((item) => (
              <div className="product-row" key={`${item.name}-${item.grades}`}>
                <strong>{item.name}</strong>
                <span>{item.grades}</span>
                <span>{item.sizes}</span>
              </div>
            ))}
          </div>
          <div style={{ marginTop: "2rem", display: "flex", gap: "0.85rem", flexWrap: "wrap" }}>
            <a className="btn btn-primary" href="tel:+15736353238">
              Call to Order
            </a>
            <Link className="btn btn-outline-dark" href="/race-fuels">
              See Race Fuels
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
