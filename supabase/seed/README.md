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
