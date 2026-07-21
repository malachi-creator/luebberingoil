import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";

export const metadata: Metadata = {
  title: "About",
  description:
    "Learn the history of Luebbering Oil Company — a family-owned Mid-Missouri fuel distributor since 1973.",
};

const milestones = [
  {
    year: "1974",
    text: "Larry Luebbering purchased the business from B.H. Suthoff and began as a standard oil jobber.",
  },
  {
    year: "1976",
    text: "Became a Standard Oil jobber and built a new bulk plant with new tanks and trucks.",
  },
  {
    year: "1981–1987",
    text: "Expanded into convenience retail with Midway 66 in New Bloomfield and Luebbering's 66 in Holts Summit.",
  },
  {
    year: "1985–1989",
    text: "Purchased Bonnots Mill Oil Company and Meta Oil Company, growing the Mid-Missouri footprint.",
  },
  {
    year: "1990s",
    text: "Sons Bryan and Brad Luebbering joined as partners, carrying the business into the next generation.",
  },
  {
    year: "2013–2015",
    text: "Added Mertens Oil tank truck and card system operations, plus retail locations in Brazito and St. Thomas.",
  },
];

const team = [
  { name: "Brad Luebbering", role: "Owner" },
  { name: "Tammy Bell", role: "Office Manager" },
  { name: "Marilyn Bartley", role: "Bookkeeper" },
  { name: "Ashley Wolf", role: "Bookkeeper" },
  { name: "Cynthia Rogers", role: "Bookkeeper" },
  { name: "Ty Luebbering", role: "Driver" },
  { name: "Bo Luebbering", role: "Driver" },
  { name: "Blake Edgell", role: "Driver" },
  { name: "Curtis Raithel", role: "Driver" },
  { name: "Travis Ousley", role: "Driver" },
  { name: "John Samson", role: "Driver" },
  { name: "Max Luebbering", role: "Car Wash Attendant" },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        title="Family owned since 1973"
        description="A second- and third-generation Mid-Missouri fuel company built on dependable service and honest relationships."
        imageSrc="https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?auto=format&fit=crop&w=2400&q=80"
        imageAlt="Industrial fuel and petroleum equipment"
      />

      <section className="section">
        <div className="wrap split">
          <div className="stack">
            <div className="eyebrow">Who We Are</div>
            <h2>Still local. Still personal.</h2>
            <p className="lead">
              Luebbering Oil Company, Inc. was purchased from Suthoff Oil
              Company in 1974. Over the decades we became a Phillips Petroleum
              jobber, merged neighboring oil companies into one operation, and
              kept the family actively involved in day-to-day service.
            </p>
            <p className="lead">
              Unlike large corporate suppliers, when you call us you talk with
              people who understand your business and want to make fuel and
              lubricants simple to manage.
            </p>
          </div>
          <div className="timeline">
            {milestones.map((item) => (
              <div className="timeline-item" key={item.year}>
                <div className="timeline-year">{item.year}</div>
                <p>{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-muted">
        <div className="wrap">
          <div className="eyebrow">The Team</div>
          <h2>Meet the people behind the trucks</h2>
          <p className="lead">
            From the office to the drivers on the road, our crew keeps Mid-Missouri
            fueled and moving.
          </p>
          <div className="team-grid">
            {team.map((person) => (
              <div className="team-person" key={person.name}>
                <strong>{person.name}</strong>
                <span>{person.role}</span>
              </div>
            ))}
          </div>
          <div style={{ marginTop: "2rem" }}>
            <Link className="btn btn-secondary" href="/contact">
              Get in Touch
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
