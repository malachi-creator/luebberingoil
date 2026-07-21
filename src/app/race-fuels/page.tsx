import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";

export const metadata: Metadata = {
  title: "Sunoco Race Fuels",
  description:
    "Sunoco race fuels and racing specialty products available at Luebbering Oil Company in Hartsburg, MO.",
};

const specialties = [
  {
    name: "Power Plus Cherry Bomb",
    detail:
      "Treats 55 gal. alcohol/methanol, 20 gal. gasoline or nitromethane, or 10 gal. diesel. Blends clear and helps eliminate harsh odors and irritation.",
  },
  {
    name: "Power Plus Top Lube",
    detail:
      "Lubricates upper cylinder and fuel system for methanol, ethanol, gasoline, and diesel. Helps reduce friction and support ring seal.",
  },
  {
    name: "Track Essentials",
    detail:
      "Funnel with screen, 55-gallon drums, drum stands, drum wrenches, 5-gallon fuel jugs, jug hose, jug vents, and siphon pumps.",
  },
];

export default function RaceFuelsPage() {
  return (
    <>
      <PageHero
        title="Sunoco race fuels"
        description="Enter the winner’s circle with high-performance racing gasoline and specialty products from Sunoco."
        imageSrc="https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=2400&q=80"
        imageAlt="Race car on track representing high-performance fuel"
      />

      <section className="section">
        <div className="wrap split">
          <div className="stack">
            <div className="eyebrow">Performance Fuel</div>
            <h2>Built for the circuit</h2>
            <p className="lead">
              Winning on today&apos;s racing circuit takes more than a great
              driver and a well-built car. It takes fuels willing to go the
              distance — fuels like those produced by Sunoco, the world&apos;s
              largest manufacturer and refiner of racing gasolines.
            </p>
            <p className="lead">
              Luebbering Oil carries Sunoco race fuels and supporting specialty
              products so Mid-Missouri racers can get what they need without the
              runaround.
            </p>
          </div>
          <div
            style={{
              background:
                "linear-gradient(160deg, var(--blue-900), var(--n-900))",
              color: "#fff",
              padding: "1.75rem",
              borderRadius: "8px",
            }}
          >
            <div className="eyebrow" style={{ color: "var(--red-400)" }}>
              Featured
            </div>
            <h3
              style={{
                fontFamily: "var(--font-display)",
                textTransform: "uppercase",
                fontSize: "2rem",
                color: "#fff",
                marginBottom: "0.75rem",
              }}
            >
              Sunoco EXO2
            </h3>
            <p style={{ marginBottom: "0.75rem" }}>
              <strong>Leaded · Octane: 110</strong>
            </p>
            <p style={{ color: "rgba(255,255,255,0.8)" }}>
              A highly oxygenated race fuel that can benefit crate engines,
              two-barrel engines, classes with cylinder-head limitations, and
              engines running at higher elevations. Requires a richer air/fuel
              mixture — consult tech data before use.
            </p>
            <p
              style={{
                marginTop: "1rem",
                fontSize: "0.9rem",
                color: "rgba(255,255,255,0.65)",
              }}
            >
              For off-road and racing applications only. Legal in California
              only for racing vehicles in sanctioned racing events.
            </p>
          </div>
        </div>
      </section>

      <section className="section section-muted">
        <div className="wrap">
          <div className="eyebrow">Racing Specialty Products</div>
          <h2>Accessories for race day</h2>
          <div className="product-list" style={{ marginTop: "1.5rem" }}>
            {specialties.map((item) => (
              <div className="product-row" key={item.name}>
                <strong>{item.name}</strong>
                <span style={{ gridColumn: "span 2" }}>{item.detail}</span>
              </div>
            ))}
          </div>
          <div style={{ marginTop: "2rem" }}>
            <Link className="btn btn-primary" href="/contact">
              Ask About Availability
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
