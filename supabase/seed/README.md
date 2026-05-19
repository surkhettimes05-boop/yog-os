# YOG OS Nepal FMCG Demo Seed Pack

This directory contains the repeatable operational simulation pack for local/demo use.

```txt
Migrations define schema.
Seed pack defines demo/business story.
Never mix them.
```

## Files

- `yog-os-nepal-fmcg-demo.sql` — deterministic Nepal FMCG demo dataset

## Usage

After resetting or preparing a local Supabase database, run:

```powershell
psql "$env:DATABASE_URL" -f supabase/seed/yog-os-nepal-fmcg-demo.sql
```

or use the equivalent SQL execution path for your local Supabase setup.

## Local demo login

For local/demo verification only, create the deterministic demo user after the
local Supabase stack is running. Store the password outside git:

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

This is a local/demo only helper for seeded verification. It does not bypass the
normal auth flow and is not intended for hosted or production Supabase projects.
See `docs/demo-login.md` for hosted Supabase setup and email confirmation
requirements.

## Idempotency

The seed pack is intentionally idempotent:

- safe to rerun
- uses stable demo-owned IDs and `DEMO-` natural keys
- replaces only demo-owned records
- leaves manual/non-demo development data untouched

The script temporarily disables triggers only while removing known demo-owned rows, then restores normal behavior before inserting the deterministic dataset again.

## Business story

The pack models:

- multiple Nepal cities
- repeat retailers
- inactive retailers
- delayed payments
- fast-moving SKUs
- low-stock products
- competitor shelf visibility changes
- product test history

It exists to stress-test YOG OS as an operating system, not to become a product feature.
