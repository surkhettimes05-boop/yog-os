# Demo Login

YOG OS demo login uses normal Supabase Auth email/password sign-in. The login
form calls `supabase.auth.signInWithPassword`, so the demo user must exist in
Supabase Authentication before it can sign in.

Seeded application tables do not create auth users. Running
`supabase/seed/yog-os-nepal-fmcg-demo.sql` only creates demo business data in
the public application tables.

## Required Demo Credentials

- Email: `demo-verifier@yog.local`
- Password: set a strong value outside git, for example in
  `DEMO_LOGIN_PASSWORD`

Do not hardcode the demo password in source, docs, seed SQL, browser code, or
committed environment files.

## Create The Demo User

Use the Supabase dashboard for hosted projects:

1. Open the target Supabase project.
2. Go to Authentication > Users.
3. Add a user with email `demo-verifier@yog.local`.
4. Set the password from your private `DEMO_LOGIN_PASSWORD` value.
5. Confirm the user email before testing login.

For a local Supabase stack, create the user with the local API URL and service
role key shown by `npx supabase status`:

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
  '<local-service-role-key-from-npx-supabase-status>',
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

## Email Confirmation

Email confirmation is required before the demo user can sign in. In local setup,
the script above uses `email_confirm: true`. In hosted Supabase, confirm the
email in Authentication > Users or use the equivalent trusted admin flow.

If login shows an unconfirmed email error, the app is reaching Supabase Auth
correctly; confirm the user and try again.
