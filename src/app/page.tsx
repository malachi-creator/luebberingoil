import Image from "next/image";
import Link from "next/link";

const offerings = [
  {
    title: "Gasoline & Diesel",
    copy: "On-road and off-road fuel delivery for farms, fleets, shops, and job sites.",
  },
  {
    title: "Lubricants & DEF",
    copy: "Bulk and packaged oils, fluids, greases, and DEF from trusted suppliers.",
  },
  {
    title: "Sunoco Race Fuels",
    copy: "High-performance racing gasoline and specialty products ready when you need them.",
  },
  {
    title: "Speedy B’s Stores",
    copy: "Clean, fast, friendly, and local — convenience stores & fuel across Mid-Missouri.",
  },
];

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <div className="hero-media" aria-hidden="true">
          <div className="hero-grid" />
          <div className="hero-swoosh" />
          <div className="hero-brand-mark">
            <Image
              src="/logo-loc.png"
              alt=""
              width={720}
              height={336}
              priority
            />
          </div>
        </div>
        <div className="hero-scrim" />
        <div className="hero-content">
          <h1 className="hero-brand">
            Luebbering <span className="accent">Oil</span> Company
          </h1>
          <p className="hero-line">Gas, diesel, and oil since 1973</p>
          <p className="hero-copy">
            Family-owned fuel delivery for commercial and residential customers
            across Mid-Missouri.
          </p>
          <div className="hero-actions">
            <a className="btn btn-primary" href="tel:+15736353238">
              Call (573) 635-3238
            </a>
            <Link className="btn btn-outline" href="/products">
              Browse Products
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap split">
          <div className="stack reveal">
            <div className="eyebrow">About Us</div>
            <h2>Three generations. One phone number.</h2>
            <p className="lead">
              At Luebbering Oil Company, we&apos;ve proudly served Mid-Missouri
              as a family-owned business since 1973. When you call, you speak
              with real people who know the industry and want to help.
            </p>
            <p className="lead">
              From gasoline and diesel delivery to lubricants, DEF, and specialty
              products, we keep it simple, reliable, and personal.
            </p>
            <div style={{ marginTop: "0.5rem" }}>
              <Link className="btn btn-secondary" href="/about">
                Our Story
              </Link>
            </div>
          </div>
          <div className="reveal" style={{ justifySelf: "center" }}>
            <Image
              src="/logo-full.png"
              alt="Luebbering Oil Co. logo, established 1973"
              width={420}
              height={196}
              style={{ width: "100%", height: "auto", maxWidth: 420 }}
            />
          </div>
        </div>
      </section>

      <section className="section section-muted">
        <div className="wrap">
          <div className="eyebrow">What We Deliver</div>
          <h2>Fuel and products you can count on</h2>
          <p className="lead" style={{ marginBottom: "2rem" }}>
            Commercial and residential service across Mid-Missouri — gasoline,
            diesel, lubricants, racing fuel, and more.
          </p>
          <div className="product-list">
            {offerings.map((item) => (
              <div className="product-row" key={item.title}>
                <strong>{item.title}</strong>
                <span style={{ gridColumn: "span 2" }}>{item.copy}</span>
              </div>
            ))}
          </div>
          <div
            style={{
              marginTop: "1.75rem",
              display: "flex",
              gap: "0.85rem",
              flexWrap: "wrap",
            }}
          >
            <Link className="btn btn-outline-dark" href="/products">
              View Full Product List
            </Link>
            <Link className="btn btn-secondary" href="/stores">
              Find a Store
            </Link>
          </div>
        </div>
      </section>

      <section className="section section-ink">
        <div className="wrap split">
          <div>
            <div className="eyebrow">Ready When You Are</div>
            <h2>Order by phone or stop by the home office</h2>
            <p className="lead">
              Place your order in person or by phone. Same family. Dependable
              delivery. Hartsburg headquarters open weekdays.
            </p>
          </div>
          <div className="stack">
            <p>
              <strong style={{ color: "#fff" }}>11449 US Highway 63 S</strong>
              <br />
              Hartsburg, MO 65039
            </p>
            <p>
              <strong style={{ color: "#fff" }}>Home Office</strong>
              <br />
              Mon–Fri 7:30am–4:00pm
            </p>
            <div className="hero-actions">
              <a className="btn btn-primary" href="tel:+15736353238">
                Call Now
              </a>
              <Link className="btn btn-outline" href="/contact">
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
