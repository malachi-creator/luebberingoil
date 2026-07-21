import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";

export const metadata: Metadata = {
  title: "Convenience Stores",
  description:
    "LOC Convenience Stores — Speedy B’s locations in New Bloomfield, Holts Summit, and Jefferson City, Missouri.",
};

const stores = [
  {
    name: "Speedy B’s #4",
    address: "300 State Rd. AE",
    city: "New Bloomfield, MO 65063",
    phone: "(573) 491-3318",
    tel: "+15734913318",
    maps: "https://maps.google.com/?q=300+State+Rd+AE,+New+Bloomfield,+MO+65063",
  },
  {
    name: "Speedy B’s #5",
    address: "115 W. Simon Blvd.",
    city: "Holts Summit, MO 65043",
    phone: "(573) 896-5337",
    tel: "+15738965337",
    maps: "https://maps.google.com/?q=115+W+Simon+Blvd,+Holts+Summit,+MO+65043",
  },
  {
    name: "Speedy B’s #7",
    address: "9318 Pleasant Hill Rd.",
    city: "Jefferson City, MO 65101",
    phone: "(573) 496-3585",
    tel: "+15734963585",
    maps: "https://maps.google.com/?q=9318+Pleasant+Hill+Rd,+Jefferson+City,+MO+65101",
  },
  {
    name: "Speedy B’s #9",
    address: "4404 Rainbow Dr",
    city: "Jefferson City, MO 65109",
    phone: "(573) 893-6030",
    tel: "+15738936030",
    maps: "https://maps.google.com/?q=4404+Rainbow+Dr,+Jefferson+City,+MO+65109",
  },
];

export default function StoresPage() {
  return (
    <>
      <PageHero
        title="LOC Convenience Stores"
        description="Clean, fast, friendly, and local — Speedy B’s locations across Mid-Missouri."
      />

      <section className="section">
        <div className="wrap">
          <div className="eyebrow">Retail Locations</div>
          <h2>Find a Speedy B’s near you</h2>
          <p className="lead" style={{ marginBottom: "1.75rem" }}>
            Stop in for fuel and everyday convenience at our family-operated
            stores in New Bloomfield, Holts Summit, and Jefferson City.
          </p>
          <div className="product-list">
            {stores.map((store) => (
              <div className="product-row store-row" key={store.name}>
                <div>
                  <strong>{store.name}</strong>
                  <span className="store-address">
                    {store.address}
                    <br />
                    {store.city}
                  </span>
                </div>
                <span>
                  <a href={`tel:${store.tel}`}>{store.phone}</a>
                </span>
                <span>
                  <a
                    href={store.maps}
                    target="_blank"
                    rel="noreferrer"
                    className="store-map-link"
                  >
                    Open in Maps
                  </a>
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
