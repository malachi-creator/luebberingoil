import Image from "next/image";

type PageHeroProps = {
  title: string;
  description: string;
  imageSrc: string;
  imageAlt: string;
};

export function PageHero({
  title,
  description,
  imageSrc,
  imageAlt,
}: PageHeroProps) {
  return (
    <section className="page-hero">
      <div className="hero-media">
        <Image
          src={imageSrc}
          alt={imageAlt}
          fill
          priority
          sizes="100vw"
          style={{ objectFit: "cover" }}
        />
      </div>
      <div className="hero-scrim" />
      <div className="wrap">
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
    </section>
  );
}
