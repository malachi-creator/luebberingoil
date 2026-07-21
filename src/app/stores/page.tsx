import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Speedy B’s Convenience Stores",
  description:
    "Speedy B’s — clean, fast, friendly, and local. Convenience stores and fuel in New Bloomfield, Holts Summit, and Jefferson City, Missouri.",
};

const stores = [
  {
    name: "Speedy B’s #4",
    address: "300 State Rd. AE",
    city: "New Bloomfield, MO 65063",
    phone: "(573) 491-3318",
    tel: "+15734913318",
    maps: "https://maps.google.com/?q=300+State+Rd+AE,+New+Bloomfield,+MO+65063",
    image: "/stores/speedy-b4.jpg",
    imageAlt: "Exterior of Speedy B’s #4 / Midway 66 in New Bloomfield, MO",
  },
  {
    name: "Speedy B’s #5",
    address: "115 W. Simon Blvd.",
    city: "Holts Summit, MO 65043",
    phone: "(573) 896-5337",
    tel: "+15738965337",
    maps: "https://maps.google.com/?q=115+W+Simon+Blvd,+Holts+Summit,+MO+65043",
    image: "/stores/speedy-b5.jpg",
    imageAlt: "Exterior of Speedy B’s #5 in Holts Summit, MO",
  },
  {
    name: "Speedy B’s #7",
    address: "9318 Pleasant Hill Rd.",
    city: "Jefferson City, MO 65101",
    phone: "(573) 496-3585",
    tel: "+15734963585",
    maps: "https://maps.google.com/?q=9318+Pleasant+Hill+Rd,+Jefferson+City,+MO+65101",
    image: "/stores/speedy-b7.jpg",
    imageAlt: "Exterior of Speedy B’s #7 at 9318 Pleasant Hill Rd, Jefferson City, MO",
  },
  {
    name: "Speedy B’s #9",
    address: "4404 Rainbow Dr",
    city: "Jefferson City, MO 65109",
    phone: "(573) 893-6030",
    tel: "+15738936030",
    maps: "https://maps.google.com/?q=4404+Rainbow+Dr,+Jefferson+City,+MO+65109",
    image: "/stores/speedy-b9.jpg",
    imageAlt: "Exterior of Speedy B’s #9 on Rainbow Dr in Jefferson City, MO",
  },
];

export default function StoresPage() {
  return (
    <div className="speedy">
      <section className="speedy-hero">
        <div className="speedy-hero-inner wrap">
          <div className="speedy-hero-copy">
            <p className="speedy-arch">Convenient Store</p>
            <h1 className="speedy-title">Speedy B&apos;s</h1>
            <p className="speedy-tagline">
              Fastest in the <span>Midwest</span>
            </p>
            <p className="speedy-lead">
              Clean, fast, friendly, and local — gas up, grab what you need, and
              hit the road at Speedy B&apos;s locations across Mid-Missouri.
            </p>
            <div className="speedy-actions">
              <a className="speedy-btn" href="#locations">
                Find a Store
              </a>
              <Link className="speedy-btn-ghost" href="/contact">
                Contact LOC
              </Link>
            </div>
          </div>
          <div className="speedy-hero-mark">
            <Image
              src="/speedy-bs/logo.png"
              alt="Speedy B's — Convenient Store, Fastest in the Midwest"
              width={640}
              height={480}
              priority
            />
          </div>
        </div>
      </section>

      <section className="section" id="locations">
        <div className="wrap">
          <div className="speedy-eyebrow">Retail Locations</div>
          <h2 className="speedy-h2">Find a Speedy B&apos;s near you</h2>
          <p className="lead" style={{ marginBottom: "1.75rem" }}>
            Family-operated convenience stores and fuel islands in New
            Bloomfield, Holts Summit, and Jefferson City.
          </p>
          <div className="store-gallery">
            {stores.map((store) => (
              <article className="store-item" key={store.name}>
                <div className="store-photo">
                  <Image
                    src={store.image}
                    alt={store.imageAlt}
                    width={1200}
                    height={828}
                    sizes="(max-width: 860px) 100vw, 50vw"
                  />
                </div>
                <div className="store-meta">
                  <h3 className="speedy-store-name">{store.name}</h3>
                  <p className="store-address">
                    {store.address}
                    <br />
                    {store.city}
                  </p>
                  <p>
                    <a href={`tel:${store.tel}`}>{store.phone}</a>
                  </p>
                  <p>
                    <a
                      href={store.maps}
                      target="_blank"
                      rel="noreferrer"
                      className="store-map-link"
                    >
                      Open in Maps
                    </a>
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="speedy-band">
        <div className="wrap speedy-band-inner">
          <p className="speedy-band-kicker">A Luebbering Oil Company brand</p>
          <p className="speedy-band-copy">
            Speedy B&apos;s is the retail side of Luebbering Oil — same family,
            same Mid-Missouri roots, built for drivers who need to move fast.
          </p>
          <Link className="speedy-btn" href="/about">
            About Luebbering Oil
          </Link>
        </div>
      </section>
    </div>
  );
}
