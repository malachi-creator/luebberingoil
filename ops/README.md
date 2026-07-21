# Luebbering Oil — Wholesale Ops (`luebbering-ops`)

Separate wholesale fuel operations platform for LOC (not the public marketing site).

## What it includes

- **Office web app** — customers, dual gallon tracking (physical tank + prepaid contract), price catalog, inventory, orders, dispatch, trucks/shifts, billing CSV
- **Driver PWA** — `/driver` with offline ticket queue (localStorage sync)
- **PostgreSQL + Prisma** (required for Vercel)

## Local development

1. Create a Postgres database (local Docker, Neon, etc.)
2. Copy env:

```bash
cp .env.example .env
# edit DATABASE_URL
```

3. Install and run:

```bash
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

## Deploy on Vercel

1. New Vercel project → this repo
2. **Root Directory:** `ops`
3. **Environment variables** (Neon integration usually adds these):
   - `DATABASE_URL` — pooled URL
   - `DATABASE_URL_UNPOOLED` — direct URL (required for migrations)
4. Deploy from **main** (not a deleted preview branch)
5. Seed once from your machine against the production DB:

```bash
cd ops
DATABASE_URL="postgresql://..." DATABASE_URL_UNPOOLED="postgresql://..." npm run db:seed
```

If build fails with Prisma `P1002` advisory lock timeout, confirm `DATABASE_URL_UNPOOLED` is set and redeploy. Concurrent preview deploys can also contend for the lock; wait and retry.

SQLite will not work on Vercel. Firebase is not required.
