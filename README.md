# Cycling Drafted

Fantasy league: pick 20 riders; each scores `max(0, UCI points 2027 − UCI points 2026)`.
Riders aren't exclusive. One global ranking.

## Stack
Next.js 16 (App Router, server actions) · Prisma 6 · Postgres · cheerio for PCS pages.
Hosted target: Vercel + any Postgres (Neon, Supabase, Vercel Postgres).

## Run locally
```bash
cp .env.example .env        # fill in DATABASE_URL and SESSION_SECRET
npm install
npx prisma migrate dev
npm run dev                 # http://localhost:3000
npm test                    # parser + scoring unit tests
npx tsx scripts/dev/seed-test.ts   # optional fake riders/points for local testing
```

## Points data (procyclingstats.com)
- Season points = sum of the UCI column on `procyclingstats.com/rider/<slug>/<season>`.
  (PCS's UCI *ranking* is a rolling 52 weeks, so it isn't used.)
- A rider joins the game when someone pastes their PCS link; the name is read from PCS.
- `GET /api/cron/update-points` (Vercel Cron, daily 05:00 UTC, see `vercel.json`) fetches
  base-season points once per rider, then refreshes game-season points, stalest first,
  within a ~4.5 min budget. Requests are spaced 1.5 s apart.
- `npm run update-points` does a full refresh with no time limit.
- Parsing follows the selectors used by the open-source `procyclingstats` Python package.
  If PCS changes its markup, parsing throws (and the rider is reported as failed)
  rather than recording 0.

## Deploy (Vercel)
1. Push this folder to a GitHub repo and import it in Vercel.
2. Create a Postgres database; set `DATABASE_URL`, `SESSION_SECRET`, `CRON_SECRET`, `TEAM_LOCK_AT` in Vercel env vars.
3. `npm run build` runs `prisma migrate deploy` first.
4. Add your domain under Project → Settings → Domains.

Note: Vercel Hobby runs crons at most once a day. With many distinct riders, one run may
not cover them all; the next run continues with the stalest ones.

## Not built yet
Password reset (needs an email provider), transfers, friend leagues, admin page.
