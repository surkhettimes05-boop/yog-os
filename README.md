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

For local/demo only seeded verification, create the deterministic demo user
against the local Supabase stack using the local secret key shown by
`npx supabase status`. Store the password outside git:

```powershell
$env:DEMO_LOGIN_PASSWORD = '<choose-a-private-demo-password>'

@'
import { createClient } from '@supabase/supabase-js'

const password = process.env.DEMO_LOGIN_PASSWORD

if (!password) {
  throw new Error('Set DEMO_LOGIN_PASSWORD before creating the demo auth user.')
}

const supabase = createClient(
  'http://127.0.0.1:54321',
  '<local-secret-key-from-npx-supabase-status>',
  { auth: { autoRefreshToken: false, persistSession: false } },
)

const email = 'demo-verifier@yog.local'
const { data } = await supabase.auth.admin.listUsers()

if (!data.users.some((user) => user.email === email)) {
  const { error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  })

  if (error) throw error
}
'@ | node --input-type=module -
```

Then sign in normally through `/login` with:

```txt
demo-verifier@yog.local
<your private DEMO_LOGIN_PASSWORD value>
```

This keeps verification honest: it creates a real local auth user, uses the
normal sign-in flow, and does not change production auth behavior or add any
bypass.

See `docs/demo-login.md` for hosted Supabase setup and email confirmation
requirements.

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
