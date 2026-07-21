# Luebbering Oil Company Website

Marketing site for [Luebbering Oil Company](https://www.luebberingoilcompany.com) — a family-owned Mid-Missouri fuel distributor since 1973.

Built with **Next.js** and ready to deploy on **Vercel**.

## Local development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deploy on Vercel

1. Push this repository to GitHub.
2. Import the project in [Vercel](https://vercel.com/new).
3. Use the default Next.js settings (Framework Preset: Next.js).
4. Deploy, then point `luebberingoilcompany.com` DNS to Vercel.

## Pages

- `/` — Home
- `/products` — Gasoline, diesel, and lubricants
- `/race-fuels` — Sunoco race fuels & specialty products
- `/stores` — LOC Convenience Stores / Speedy B’s locations
- `/about` — Company history and team
- `/contact` — Hours, location, and inquiry form
- `/credit` — Credit application info

## Brand

Design tokens and logo assets follow `luebbering-design-system.html` (red `#EC2931`, blue `#065A99`, ink `#1D1D1B`).

## Wholesale ops (separate app)

The wholesale fuel ops platform lives in [`ops/`](ops/) and is meant to be extracted to its own `luebbering-ops` repository. See [ops/README.md](ops/README.md).
