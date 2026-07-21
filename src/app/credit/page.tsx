import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";

export const metadata: Metadata = {
  title: "Credit Application",
  description:
    "Apply for credit with Luebbering Oil Company. Call the home office or visit us in Hartsburg, MO.",
};

export default function CreditPage() {
  return (
    <>
      <PageHero
        title="Credit application"
        description="Apply for a business fuel account with Luebbering Oil Company, Inc."
        imageSrc="https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=2400&q=80"
        imageAlt="Business paperwork for a fuel credit application"
      />

      <section className="section">
        <div className="wrap stack" style={{ maxWidth: "720px" }}>
          <div className="eyebrow">Accounts</div>
          <h2>Start a credit account</h2>
          <p className="lead">
            Please apply for credit by contacting our home office. We can walk
            you through the application, answer questions about delivery
            schedules, and get your account set up the right way.
          </p>
          <p className="lead">
            You can also stop by during office hours to complete paperwork in
            person at our Hartsburg headquarters.
          </p>
          <div style={{ display: "flex", gap: "0.85rem", flexWrap: "wrap" }}>
            <a className="btn btn-primary" href="tel:+15736353238">
              Call (573) 635-3238
            </a>
            <Link className="btn btn-outline-dark" href="/contact">
              Contact the Office
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
