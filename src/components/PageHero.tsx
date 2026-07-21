import Image from "next/image";

type PageHeroProps = {
  title: string;
  description: string;
};

export function PageHero({ title, description }: PageHeroProps) {
  return (
    <section className="page-hero">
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
      <div className="wrap">
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
    </section>
  );
}
