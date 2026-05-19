# Local Demo Login Documentation Design

## Goal

Make local seeded verification honest and repeatable by documenting one deterministic demo user creation command for local Supabase.

## Decision

Use documentation only for this phase.

```txt
Verification convenience must not weaken production auth.
```

## Local demo credentials

- Email: `demo-verifier@yog.local`
- Password: `DemoPass123!`

These credentials are for local/demo verification only.

## Scope

Update:
- `supabase/seed/README.md`
- `README.md`

Document:
- when to create the demo user
- the exact local-only command to create it
- that the command targets the local Supabase API and service-role key from `npx supabase status`
- that the normal login flow is still used; there are no bypasses

## Non-goals

- no production auth changes
- no fake auth bypasses
- no SQL writes into Supabase auth internals
- no hosted-project automation

## Verification outcome

After local Supabase is running and the user is created, an operator can sign in through `/login` and access the seeded authenticated pages normally.
