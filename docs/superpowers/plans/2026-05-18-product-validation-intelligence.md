# Product Validation Intelligence Layer Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a centralized Product Validation workspace with operational learning workflows and synthesized dashboard/operations signals for flavor, consumption, packaging, and reorder intelligence.

**Architecture:** Extend the existing Supabase schema with four append-oriented validation tables plus auditable SQL views for summary analytics. Build one `/product-validation` workspace that owns all learning workflows, then consume compact summary views from the existing dashboard and operations intelligence screens.

**Tech Stack:** Next.js App Router, TypeScript, Supabase/PostgreSQL, Vitest, Testing Library, Tailwind CSS.

---

## File Map

### Create
- `src/app/(app)/product-validation/page.tsx`
- `src/features/product-validation/types.ts`
- `src/features/product-validation/queries.ts`
- `src/features/product-validation/actions.ts`
- `src/features/product-validation/summary-cards.tsx`
- `src/features/product-validation/flavor-version-form.tsx`
- `src/features/product-validation/flavor-version-table.tsx`
- `src/features/product-validation/consumption-observation-form.tsx`
- `src/features/product-validation/consumption-observation-table.tsx`
- `src/features/product-validation/packaging-test-form.tsx`
- `src/features/product-validation/packaging-test-table.tsx`
- `src/features/product-validation/reorder-analysis-form.tsx`
- `src/features/product-validation/reorder-analysis-table.tsx`
- `src/features/product-validation/flavor-comparison.tsx`
- `tests/product-validation.test.tsx`
- `tests/product-validation-queries.test.ts`

### Modify
- `supabase/migrations/202605180001_yog_os_v1.sql`
- `tests/schema.sql.md`
- `src/lib/validation.ts`
- `src/components/app-shell.tsx`
- `src/features/dashboard/queries.ts`
- `src/features/dashboard/kpi-cards.tsx` or add a new validation summary component if cleaner
- `src/app/(app)/dashboard/page.tsx`
- `src/features/operations-intelligence/queries.ts`
- `src/features/operations-intelligence/kpi-cards.tsx` or add a dedicated validation block if cleaner
- `src/app/(app)/operations-intelligence/page.tsx`
- `tests/dashboard.test.ts`
- `tests/operations-intelligence.test.tsx`
- `tests/navigation.test.tsx`
- `supabase/seed/yog-os-nepal-fmcg-demo.sql`
- `tests/seed-pack.test.ts`

---

### Task 1: Define schema contract and database layer

**Files:**
- Modify: `tests/schema.sql.md`
- Modify: `supabase/migrations/202605180001_yog_os_v1.sql`

- [ ] **Step 1: Write the failing schema expectation update**

Add contract sections for:
- `flavor_versions`
- `consumption_observations`
- `packaging_tests`
- `reorder_analysis`
- `flavor_performance_summary`
- `packaging_issue_summary`
- `reorder_behavior_summary`
- `validation_dashboard_summary`

- [ ] **Step 2: Add failing SQL-oriented assertions where practical**

Extend `tests/seed-pack.test.ts` or add schema-oriented checks that expect the new tables/views to exist in the migration text.

- [ ] **Step 3: Run the relevant tests and confirm failure**

Run:
```bash
npm test -- --run tests/seed-pack.test.ts
```
Expected: fail because the migration does not yet contain the new tables/views.

- [ ] **Step 4: Implement minimal schema additions**

Add the four tables, indexes, RLS policies, and summary views to the migration.

- [ ] **Step 5: Re-run the relevant tests**

Run:
```bash
npm test -- --run tests/seed-pack.test.ts
```
Expected: pass.

- [ ] **Step 6: Commit**

```bash
git add tests/schema.sql.md tests/seed-pack.test.ts supabase/migrations/202605180001_yog_os_v1.sql
git commit -m "feat: add product validation schema"
```

### Task 2: Add validation inputs and query layer

**Files:**
- Modify: `src/lib/validation.ts`
- Create: `src/features/product-validation/types.ts`
- Create: `src/features/product-validation/queries.ts`
- Create: `src/features/product-validation/actions.ts`
- Test: `tests/product-validation-queries.test.ts`

- [ ] **Step 1: Write failing query/validation tests**

Cover:
- flavor summary mapping
- packaging issue mapping
- reorder summary mapping
- accepted payloads for all four forms

- [ ] **Step 2: Run the tests and confirm failure**

Run:
```bash
npm test -- --run tests/product-validation-queries.test.ts
```
Expected: fail because the product-validation modules do not exist yet.

- [ ] **Step 3: Implement minimal types, schemas, actions, and queries**

Create focused DTOs and server actions following the existing product-test / competitor-report patterns.

- [ ] **Step 4: Re-run tests**

Run:
```bash
npm test -- --run tests/product-validation-queries.test.ts
```
Expected: pass.

- [ ] **Step 5: Commit**

```bash
git add src/lib/validation.ts src/features/product-validation tests/product-validation-queries.test.ts
git commit -m "feat: add product validation data layer"
```

### Task 3: Build the centralized Product Validation workspace

**Files:**
- Create: `src/app/(app)/product-validation/page.tsx`
- Create: `src/features/product-validation/*.tsx`
- Modify: `src/components/app-shell.tsx`
- Test: `tests/product-validation.test.tsx`
- Modify: `tests/navigation.test.tsx`

- [ ] **Step 1: Write failing rendering tests**

Cover:
- navigation link to Product Validation
- summary cards render
- all four sections render
- flavor comparison view renders comparison rows without charting

- [ ] **Step 2: Run tests and confirm failure**

Run:
```bash
npm test -- --run tests/product-validation.test.tsx tests/navigation.test.tsx
```
Expected: fail because the workspace does not exist.

- [ ] **Step 3: Implement minimal workspace UI**

Build:
- one page
- four compact sections
- recent-record tables
- summary cards
- flavor comparison table/cards with badges and directional highlights

- [ ] **Step 4: Re-run tests**

Run:
```bash
npm test -- --run tests/product-validation.test.tsx tests/navigation.test.tsx
```
Expected: pass.

- [ ] **Step 5: Commit**

```bash
git add src/app/(app)/product-validation src/components/app-shell.tsx src/features/product-validation tests/product-validation.test.tsx tests/navigation.test.tsx
git commit -m "feat: add product validation workspace"
```

### Task 4: Surface high-signal intelligence on dashboard and operations pages

**Files:**
- Modify: `src/features/dashboard/queries.ts`
- Modify: `src/app/(app)/dashboard/page.tsx`
- Modify: dashboard UI components as needed
- Modify: `src/features/operations-intelligence/queries.ts`
- Modify: `src/app/(app)/operations-intelligence/page.tsx`
- Modify: operations UI components as needed
- Test: `tests/dashboard.test.ts`
- Test: `tests/operations-intelligence.test.tsx`

- [ ] **Step 1: Write failing dashboard and operations tests**

Cover:
- best performing flavor
- fastest reorder flavor/product
- packaging issue alert count
- strongest repeat retailer
- validation summary rendering

- [ ] **Step 2: Run tests and confirm failure**

Run:
```bash
npm test -- --run tests/dashboard.test.ts tests/operations-intelligence.test.tsx
```
Expected: fail because the new signals are not exposed yet.

- [ ] **Step 3: Implement minimal query and UI changes**

Consume summary views only; do not duplicate business logic in React.

- [ ] **Step 4: Re-run tests**

Run:
```bash
npm test -- --run tests/dashboard.test.ts tests/operations-intelligence.test.tsx
```
Expected: pass.

- [ ] **Step 5: Commit**

```bash
git add src/features/dashboard src/app/(app)/dashboard/page.tsx src/features/operations-intelligence src/app/(app)/operations-intelligence/page.tsx tests/dashboard.test.ts tests/operations-intelligence.test.tsx
git commit -m "feat: surface product validation intelligence"
```

### Task 5: Extend deterministic seed data and verify integrated flows

**Files:**
- Modify: `supabase/seed/yog-os-nepal-fmcg-demo.sql`
- Modify: `tests/seed-pack.test.ts`

- [ ] **Step 1: Write failing seed expectations**

Expect deterministic demo records for:
- multiple flavor versions
- consumption observations
- packaging tests
- reorder analysis rows

- [ ] **Step 2: Run tests and confirm failure**

Run:
```bash
npm test -- --run tests/seed-pack.test.ts
```
Expected: fail because the seed file lacks validation-layer demo data.

- [ ] **Step 3: Add deterministic seed data**

Add linked records that tell a coherent business story across products, flavors, observations, packaging, and reorder behavior.

- [ ] **Step 4: Re-run tests**

Run:
```bash
npm test -- --run tests/seed-pack.test.ts
```
Expected: pass.

- [ ] **Step 5: Commit**

```bash
git add supabase/seed/yog-os-nepal-fmcg-demo.sql tests/seed-pack.test.ts
git commit -m "feat: seed product validation demo data"
```

### Task 6: Final verification

**Files:**
- Modify only if a verification failure exposes a real bug

- [ ] **Step 1: Reset and seed local Supabase**

```bash
npx supabase db reset
# if db query rejects multi-statement seed again, apply with psql against the local db container
```

- [ ] **Step 2: Run full verification**

```bash
npm test -- --run
npm run lint
npm run build
```

- [ ] **Step 3: Run the app and smoke-test live routes**

Verify:
- `/product-validation`
- `/dashboard`
- `/operations-intelligence`

And confirm:
- learning workflows render
- summary cards align with seeded data
- flavor comparison is readable without charts
- packaging issues and reorder signals surface correctly

- [ ] **Step 4: Commit final verification fixes if needed**

```bash
git add <only verification-related files>
git commit -m "fix: complete product validation verification"
```

---

## Self-Review

### Spec coverage
- Centralized workspace: Task 3
- Four requested tables: Task 1
- Dashboard additions: Task 4
- Operations intelligence additions: Task 4
- Flavor comparison view without charts: Task 3
- No AI / no chart library: preserved throughout
- Local verification and Git commits: Task 6

### Placeholder scan
- No TBD/TODO placeholders remain.

### Type consistency
- Summary naming is consistently based on `flavor_performance_summary`, `packaging_issue_summary`, `reorder_behavior_summary`, and `validation_dashboard_summary`.

## Execution Options

Plan complete and saved to `docs/superpowers/plans/2026-05-18-product-validation-intelligence.md`.

Two execution options:

1. **Subagent-Driven (recommended)** - dispatch a fresh subagent per task, review between tasks, faster iteration.
2. **Inline Execution** - execute tasks in this session using the plan with review checkpoints.
