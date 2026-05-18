# Operational Simulation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a deterministic Nepal FMCG demo seed pack, refactor the dashboard into an operator control panel, and add targeted server-driven filters plus integration hardening.

**Architecture:** Keep schema and seed data separate by adding a repeatable SQL seed pack under `supabase/seed/`. Extend existing query modules and dashboard components rather than creating new product surfaces, and apply simple URL-driven filters only where they improve decisions.

**Tech Stack:** Next.js App Router, React 19, TypeScript, Supabase/PostgreSQL, SQL seed scripts, Zod, Vitest, Testing Library

---

### Task 1: Seed pack contract and deterministic dataset

**Files:**
- Create: `supabase/seed/yog-os-nepal-fmcg-demo.sql`
- Create: `supabase/seed/README.md`
- Test: `tests/seed-pack.test.ts`

- [ ] Write failing tests that assert the seed pack files exist and document idempotency/demo ownership rules.
- [ ] Run the targeted test and confirm failure.
- [ ] Add a deterministic SQL seed file with stable demo-owned IDs/natural keys for products, retailers, batches, orders, inventory movements, competitor reports, and product tests.
- [ ] Add seed README with reset/seed usage, idempotency rules, and the migrations-vs-seed boundary.
- [ ] Re-run the targeted test and confirm pass.

### Task 2: Dashboard alert model and server-side filters

**Files:**
- Modify: `src/features/dashboard/queries.ts`
- Modify: `src/features/dashboard/kpi-cards.tsx`
- Modify: `src/features/dashboard/low-stock-list.tsx`
- Create: `src/features/dashboard/delayed-payment-list.tsx`
- Create: `src/features/dashboard/filter-bar.tsx`
- Modify: `src/app/(app)/dashboard/page.tsx`
- Modify: `tests/dashboard.test.ts`

- [ ] Write failing tests for actionable dashboard metrics, delayed-payment alerts, and filtered query arguments.
- [ ] Run dashboard tests and confirm failure.
- [ ] Implement minimal query/filter changes and replace weak metrics with operator-focused cards.
- [ ] Add delayed-payment alert UI and a server-driven filter form.
- [ ] Re-run dashboard tests and confirm pass.

### Task 3: Targeted filtering for useful operational views

**Files:**
- Modify: `src/features/orders/queries.ts`
- Modify: `src/app/(app)/orders/page.tsx`
- Modify: `src/features/operations-intelligence/queries.ts`
- Modify: `src/app/(app)/operations-intelligence/page.tsx`
- Create: `src/features/operations-intelligence/filter-bar.tsx`
- Modify: `tests/orders.test.ts`
- Modify: `tests/operations-intelligence.test.tsx`

- [ ] Write failing tests for useful order and operations-intelligence filters.
- [ ] Run targeted tests and confirm failure.
- [ ] Implement server-driven filtering by city, product, retailer type, and date range where it changes decisions.
- [ ] Re-run targeted tests and confirm pass.

### Task 4: Integration hardening against realistic flows

**Files:**
- Modify only where seeded data exposes weak assumptions.
- Test: existing module tests as needed

- [ ] Run focused existing tests against the expanded query behavior.
- [ ] Fix broken assumptions discovered in order, inventory, competitor-report, product-test, dashboard, or intelligence flows.
- [ ] Add/update tests for each fix.
- [ ] Re-run the affected tests until green.

### Task 5: Local simulation verification and commit

**Files:**
- Modify as needed based on verification findings.

- [ ] Run the seed/reset workflow locally.
- [ ] Run `npm test -- --run`.
- [ ] Run `npm run lint`.
- [ ] Run `npm run build`.
- [ ] Start the app locally and manually verify dashboard, filters, and core workflows against the seeded dataset.
- [ ] Fix all issues found.
- [ ] Commit the completed phase.
