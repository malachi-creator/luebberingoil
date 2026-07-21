# Luebbering Oil — Wholesale Ops (`luebbering-ops`)

Separate wholesale fuel operations platform for LOC (not the public marketing site).

Designed to live in its own GitHub repo (`luebbering-ops`). It currently lives under [`ops/`](.) in the marketing repository only because this cloud environment cannot create a new GitHub repo with the available token — extract this folder to a new repository when ready.

## What it includes

- **Office web app** — customers, dual gallon tracking (physical tank + prepaid contract), price catalog, inventory, orders, dispatch, trucks/shifts, billing CSV
- **Driver PWA** — `/driver` with offline ticket queue (localStorage sync)
- **SQLite + Prisma** for local/dev (swap `DATABASE_URL` to Postgres for production)

## Quick start

```bash
cd ops
npm install
npx prisma migrate dev
npm run db:seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Demo logins (password `password123`)

| Email | Role |
|-------|------|
| `admin@luebberingoil.com` | Admin |
| `office@luebberingoil.com` | Office / dispatch |
| `driver@luebberingoil.com` | Driver |

## Extract to its own repo

```bash
# from monorepo root
git subtree split -P ops -b luebbering-ops-main
# then push that branch to a new empty repo named luebbering-ops
```

Or copy the `ops/` directory into a fresh repository and `git init`.

## Production notes

- Set `DATABASE_URL` to Postgres and change `provider = "postgresql"` in `prisma/schema.prisma`
- Deploy as its own Vercel/Fly project (e.g. `ops.luebberingoilcompany.com`)
- Keep the marketing site on `luebberingoilcompany.com` unchanged
