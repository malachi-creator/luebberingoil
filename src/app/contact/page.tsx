import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";
import { PageHero } from "@/components/PageHero";

export const metadata: Metadata = {
  title: "Contact & Hours",
  description:
    "Contact Luebbering Oil Company in Hartsburg, MO. Call (573) 635-3238 or visit 11449 US Highway 63 S.",
};

export default function ContactPage() {
  return (
    <>
      <PageHero
        title="Hours & location"
        description="Place your order in person or by phone. We’re ready to help commercial and residential customers across Mid-Missouri."
        imageSrc="https://images.unsplash.com/photo-1423666639041-f56000c27a9a?auto=format&fit=crop&w=2400&q=80"
        imageAlt="Customer service phone for fuel delivery inquiries"
      />

      <section className="section">
        <div className="wrap contact-grid">
          <div className="stack">
            <div className="contact-block">
              <h3>Contact</h3>
              <p>
                11449 US Highway 63 S
                <br />
                Hartsburg, MO 65039
              </p>
              <p style={{ marginTop: "0.75rem" }}>
                Phone:{" "}
                <a href="tel:+15736353238">(573) 635-3238</a>
              </p>
            </div>
            <div className="contact-block">
              <h3>Home Office Hours</h3>
              <p>Monday–Friday: 7:30am–4:00pm</p>
            </div>
            <div className="contact-block">
              <h3>Directions</h3>
              <p>
                <a
                  href="https://maps.google.com/?q=11449+US+Highway+63+S,+Hartsburg,+MO+65039"
                  target="_blank"
                  rel="noreferrer"
                >
                  Open in Google Maps
                </a>
              </p>
            </div>
          </div>
          <div>
            <div className="eyebrow">Have a Question?</div>
            <h2 style={{ marginBottom: "1rem" }}>Send us a message</h2>
            <ContactForm />
          </div>
        </div>
      </section>
    </>
  );
}
