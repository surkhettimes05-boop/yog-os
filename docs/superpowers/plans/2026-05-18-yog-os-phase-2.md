# YOG OS Phase 2 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add Product Testing Lab and Field Reports modules to YOG OS while preserving the existing auditability-first architecture and UI patterns.

**Architecture:** Extend the existing server-first Next.js/Supabase app with two new database tables, two RLS-preserving summary views, two authenticated feature modules, and two routes. Reuse current form/action patterns, shared UI primitives, archive semantics, and database-level history protection rather than introducing a second implementation style.

**Tech Stack:** Next.js, TypeScript, Tailwind CSS, Supabase, PostgreSQL, Vitest/Testing Library.

---

## Planned File Structure

- `supabase/migrations/202605180001_yog_os_v1.sql` — extend existing migration with Phase 2 tables, triggers, RLS, and views.
- `tests/schema.sql.md` — extend the schema contract.
- `src/lib/validation.ts` — add Phase 2 schemas.
- `src/components/app-shell.tsx` — add navigation links.
- `src/features/product-tests/*` — types, queries, actions, form, table, archive control, summary cards.
- `src/features/field-reports/*` — types, queries, actions, form, table, archive control.
- `src/app/(app)/product-tests/page.tsx` — Product Testing Lab route.
- `src/app/(app)/field-reports/page.tsx` — Field Reports route.
- `tests/product-tests.test.tsx` — Product Testing Lab behavior.
- `tests/field-reports.test.tsx` — Field Reports behavior.
- `tests/navigation.test.tsx` — navigation additions if needed.

## Task 1: Extend the Database Schema for Phase 2

**Files:**
- Modify: `supabase/migrations/202605180001_yog_os_v1.sql`
- Modify: `tests/schema.sql.md`

- [ ] **Step 1: Extend the schema contract first**

Document:
- `product_tests` fields, score constraints, archive semantics, no hard delete
- `field_reports` fields, archive semantics, no hard delete
- indexes for `product_id`, `retailer_id`, `archived_at`, and sort-heavy date columns
- `product_test_summary` view
- `latest_field_insight` view
- RLS expectations and archived-row behavior

- [ ] **Step 2: Implement the migration additions**

Add:
- `product_tests`
- `field_reports`
- updated-at triggers
- delete-prevention triggers
- authenticated RLS policies aligned with existing modules
- `product_test_summary` view with `security_invoker = true`
- `latest_field_insight` view with `security_invoker = true`
- indexes for common joins/filtering

- [ ] **Step 3: Verify SQL shape**

Run:

```powershell
npx --yes supabase@2.98.2 db reset
```

Expected:
- PASS when Docker is available
- If Docker is unavailable in this environment, record the exact blocker and continue with static verification only.

- [ ] **Step 4: Commit**

```bash
git add supabase/migrations/202605180001_yog_os_v1.sql tests/schema.sql.md
git commit -m "feat: add phase 2 schema"
```

## Task 2: Add Shared Validation and Navigation

**Files:**
- Modify: `src/lib/validation.ts`
- Modify: `src/components/app-shell.tsx`
- Test: `tests/navigation.test.tsx`

- [ ] **Step 1: Write failing tests**

```ts
import { productTestSchema, fieldReportSchema } from '@/lib/validation'

describe('phase 2 schemas', () => {
  it('rejects out-of-range product test scores', () => {
    const result = productTestSchema.safeParse({
      tester_name: 'Asha',
      age_group: '18-24',
      product_id: 'product-1',
      version_name: 'v2',
      taste_score: 6,
      crunch_score: 4,
      spice_score: 3,
      would_buy_again: true,
      comments: '',
    })

    expect(result.success).toBe(false)
  })
})
```

Add a navigation test asserting `/product-tests` and `/field-reports` links are rendered.

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test -- --run tests/navigation.test.tsx`

- [ ] **Step 3: Implement validation + navigation**

Add:
- `productTestSchema`
- `fieldReportSchema`
- archive/status helper schemas if needed
- navigation entries for both new routes

- [ ] **Step 4: Run tests**

Run:

```powershell
npm test -- --run tests/navigation.test.tsx
```

- [ ] **Step 5: Commit**

```bash
git add src/lib/validation.ts src/components/app-shell.tsx tests/navigation.test.tsx
git commit -m "feat: add phase 2 validation and navigation"
```

## Task 3: Implement Product Testing Lab

**Files:**
- Create: `src/features/product-tests/types.ts`
- Create: `src/features/product-tests/queries.ts`
- Create: `src/features/product-tests/actions.ts`
- Create: `src/features/product-tests/product-test-form.tsx`
- Create: `src/features/product-tests/product-test-table.tsx`
- Create: `src/features/product-tests/product-test-archive-form.tsx`
- Create: `src/features/product-tests/summary-cards.tsx`
- Create: `src/app/(app)/product-tests/page.tsx`
- Test: `tests/product-tests.test.tsx`

- [ ] **Step 1: Write failing tests**

Cover:
- summary card rendering
- create/edit validation
- archive action visibility and error handling
- archived rows excluded from default list queries
- inactive products still available for historical selection/display where appropriate

- [ ] **Step 2: Run tests to verify failure**

Run: `npm test -- --run tests/product-tests.test.tsx`

- [ ] **Step 3: Implement queries and actions**

Add:
- list active/non-archived tests
- summary reads from `product_test_summary`
- Latest Field Insight reads from `latest_field_insight`
- create/update/archive server actions with form-friendly errors

- [ ] **Step 4: Implement UI**

Add:
- page route
- create/edit form
- table/list
- archive control
- four summary cards

- [ ] **Step 5: Run tests**

Run:

```powershell
npm test -- --run tests/product-tests.test.tsx
npm run lint
npm run build
```

- [ ] **Step 6: Commit**

```bash
git add src tests/product-tests.test.tsx
git commit -m "feat: add product testing lab"
```

## Task 4: Implement Field Reports

**Files:**
- Create: `src/features/field-reports/types.ts`
- Create: `src/features/field-reports/queries.ts`
- Create: `src/features/field-reports/actions.ts`
- Create: `src/features/field-reports/field-report-form.tsx`
- Create: `src/features/field-reports/field-report-table.tsx`
- Create: `src/features/field-reports/field-report-archive-form.tsx`
- Create: `src/app/(app)/field-reports/page.tsx`
- Test: `tests/field-reports.test.tsx`

- [ ] **Step 1: Write failing tests**

Cover:
- create/edit validation
- archive behavior
- archived rows excluded from default list queries
- linked retailer display
- inactive/blocked retailers still preserved in historical reports

- [ ] **Step 2: Run tests to verify failure**

Run: `npm test -- --run tests/field-reports.test.tsx`

- [ ] **Step 3: Implement queries and actions**

Add:
- list non-archived reports
- create/update/archive server actions with form-friendly errors
- retailer joins for display

- [ ] **Step 4: Implement UI**

Add:
- route
- create/edit form
- list/table
- archive control

- [ ] **Step 5: Run tests**

Run:

```powershell
npm test -- --run tests/field-reports.test.tsx
npm run lint
npm run build
```

- [ ] **Step 6: Commit**

```bash
git add src tests/field-reports.test.tsx
git commit -m "feat: add field reports"
```

## Task 5: Final Integration and Verification

**Files:**
- Modify only as needed based on verification findings
- Update docs only if implementation reveals setup changes

- [ ] **Step 1: Run full verification**

```powershell
npm test -- --run --pool=threads
npm run lint
npm run build
```

- [ ] **Step 2: Run the app locally**

```powershell
npm run dev
```

Manual checks:
- navigation includes Product Tests and Field Reports
- Product Testing Lab loads and shows summary cards
- Product Test create/edit/archive flow
- Field Report create/edit/archive flow
- archived rows disappear from default lists
- Latest Field Insight changes according to newest non-archived report

- [ ] **Step 3: Commit any final fixes**

```bash
git add .
git commit -m "test: verify phase 2 modules"
```

## Plan Self-Review

- Every approved Phase 2 requirement maps to a task.
- Existing YOG OS behavior is preserved except for approved navigation/schema additions.
- Product Tests and Field Reports both use archive semantics, not hard delete.
- Summary cards live on `/product-tests`, not the main dashboard.
- `Latest Field Insight` is the approved label and data source.
- No placeholders remain.
