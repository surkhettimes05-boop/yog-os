# YOG OS

YOG OS is a Next.js internal operations dashboard backed by Supabase Auth and PostgreSQL.

## Prerequisites

- Node.js and npm
- A Supabase project **or** a local Supabase stack
- Docker running if you use local Supabase commands such as `npx supabase start` or `npx supabase db reset`

## Environment variables

Copy the example file before starting the app:

```powershell
Copy-Item .env.example .env.local
```

Fill in both required values in `.env.local`:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

These values are required by the Supabase clients used across the app. In particular, protected routes such as `/dashboard`, `/products`, `/retailers`, and `/orders` pass through the Supabase session proxy and authenticated layout, so they will fail fast if either variable is missing.

Use one of these sources for the values:

- **Local Supabase:** copy the local API URL and anon key from the output of `npx supabase status`.
- **Hosted Supabase project:** copy the project URL and anon/public key from the project API settings in Supabase.

## Install dependencies

```powershell
npm install
```

## Supabase setup

Initialize Supabase CLI metadata once per checkout if `supabase/config.toml` does not exist yet:

```powershell
npx supabase init
```

### Option A: local Supabase

The repository already contains migrations under `supabase/migrations/`, so you can start the local stack directly:

```powershell
npx supabase start
npx supabase db reset
```

`npx supabase db reset` recreates the local database and reapplies the tracked migrations, including `supabase/migrations/202605180001_yog_os_v1.sql`. It requires Docker because the local Supabase stack runs in containers.

After the stack is up, run:

```powershell
npx supabase status
```

Copy the local API URL and anon key from that output into `.env.local`.

### Option B: hosted Supabase project

Create or choose a Supabase project, then authenticate and link this checkout:

```powershell
npx supabase login
npx supabase link --project-ref <project-ref>
```

Apply the tracked migration to the linked project:

```powershell
npx supabase db push
```

Then put the hosted project URL and anon/public key in `.env.local`.

## Start the app

```powershell
npm run dev
```

Open `http://localhost:3000`. The root route redirects to `/dashboard`; unauthenticated users are redirected to `/login`.

## Verification

With the required Supabase environment variables configured, run the expected verification suite:

```powershell
npm run lint
npm test -- --run
npm run build
```

For a manual smoke test, start the app with `npm run dev`, open `http://localhost:3000`, and confirm that:

1. unauthenticated access redirects to `/login`
2. authenticated navigation can reach `/dashboard`, `/products`, `/retailers`, and `/orders`
