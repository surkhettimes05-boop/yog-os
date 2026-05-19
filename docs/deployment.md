# YOG OS Deployment

This guide covers the deployment path for `surkhettimes05-boop/yog-os`.

## Required Environment Variables

Set these in local development and in the Vercel project:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

Use these only when the workflow needs them:

```env
SUPABASE_SERVICE_ROLE_KEY=
DATABASE_URL=
```

- `SUPABASE_SERVICE_ROLE_KEY` is for trusted server-side maintenance scripts or CI tasks only. Do not expose it to client code.
- `DATABASE_URL` is only needed for direct database tooling such as local `psql` seed runs. The app does not use Prisma or direct database access at runtime.

## Supabase Setup

1. Create or choose a Supabase project.
2. Apply the migrations in `supabase/migrations/` to the target database.
3. Confirm these core tables and views exist after migration:
   - `products`, `retailers`, `orders`, `order_items`
   - `product_tests`, `field_reports`, `content_ideas`, `ai_insights`
   - `batches`, `inventory_movements`, `competitor_reports`
   - `operations_feed`
   - `dashboard_summary`, `low_stock_products`, `validation_dashboard_summary`
4. Enable and configure Supabase Auth for email/password sign-in.
5. For local/demo data only, apply `supabase/seed/yog-os-nepal-fmcg-demo.sql` with a local `DATABASE_URL`.
6. Create demo login users in Supabase Authentication, not only seeded application tables. See `docs/demo-login.md`.
7. Do not run demo seed data against production unless the production environment is intentionally a demo.

## Vercel Deployment

1. Import the GitHub repository into Vercel.
2. Use the default Next.js framework settings.
3. Set the production environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Do not add `SUPABASE_SERVICE_ROLE_KEY` unless a trusted server-only deployment task explicitly needs it.
5. Leave `DATABASE_URL` unset unless direct database tooling is part of the deployment pipeline.
6. Use `npm run build` as the build command.
7. Deploy, then verify `/login` loads and authenticated app routes redirect correctly.

## Local Development

Install dependencies:

```bash
npm install
```

Create `.env.local` from `.env.example` and fill in local Supabase values:

```bash
cp .env.example .env.local
```

Start local Supabase when using the local stack:

```bash
npx supabase start
npx supabase db reset
```

Run the app:

```bash
npm run dev
```

Quality checks:

```bash
npm run lint
npm run build
npm test -- --run
```

Optional local seed:

```bash
psql "$DATABASE_URL" -f supabase/seed/yog-os-nepal-fmcg-demo.sql
```

## Production Safety Notes

- Keep `.env`, `.env.local`, `.vercel`, `node_modules`, and Supabase local state out of git.
- Never place service-role keys in public environment variables or browser code.
- Treat `NEXT_PUBLIC_SUPABASE_ANON_KEY` as public but still pair it with correct RLS policies.
- Apply migrations before deploying code that reads new tables or views.
- Keep seed data, demo users, and local verification records out of production unless explicitly intended.
- Verify dashboard counts against source records after migration or seed changes.
- Rotate Supabase keys immediately if a secret is exposed in logs, commits, screenshots, or shared terminals.
