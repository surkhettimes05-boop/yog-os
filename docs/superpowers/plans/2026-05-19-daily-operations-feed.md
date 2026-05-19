# Daily Operations Feed Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a central Daily Operations Feed for structured operational memory across YOG OS.

**Architecture:** Add an `operations_feed` table with enum-backed category and priority fields, expose it through a focused `/operations-feed` workspace, and surface high-priority/recent signals on the dashboard. High priority is the Phase 1 source for pinned operational insights; no separate pinning state is introduced.

**Tech Stack:** Next.js App Router, Supabase/Postgres, server actions, Zod validation, React components, Vitest/Testing Library.

---

### Task 1: Schema, validation, and navigation

**Files:**
- Create: `supabase/migrations/202605190001_operations_feed.sql`
- Modify: `src/lib/validation.ts`
- Modify: `src/components/app-shell.tsx`
- Modify: `tests/navigation.test.tsx`

- [ ] Write failing tests that expect an Operations Feed nav link and valid/invalid operations feed payloads.
- [ ] Run `npm test -- --run tests/navigation.test.tsx` and confirm the new expectations fail.
- [ ] Add the migration table, indexes, RLS policy, validation schema, and nav link.
- [ ] Re-run the targeted test and confirm it passes.

### Task 2: Operations Feed workspace

**Files:**
- Create: `src/app/(app)/operations-feed/page.tsx`
- Create: `src/features/operations-feed/actions.ts`
- Create: `src/features/operations-feed/queries.ts`
- Create: `src/features/operations-feed/types.ts`
- Create: `src/features/operations-feed/operations-feed-form.tsx`
- Create: `src/features/operations-feed/operations-feed-timeline.tsx`
- Create: `src/features/operations-feed/pinned-insights.tsx`
- Create: `tests/operations-feed.test.tsx`

- [ ] Write failing tests for readable timeline rendering, high-priority pinned insights, and query filtering.
- [ ] Run `npm test -- --run tests/operations-feed.test.tsx` and confirm failures are from missing modules.
- [ ] Implement the server action, query filters, form, timeline, pinned insights, and page composition.
- [ ] Re-run the targeted test and confirm it passes.

### Task 3: Dashboard surfacing

**Files:**
- Modify: `src/features/dashboard/queries.ts`
- Create: `src/features/dashboard/operations-feed-summary.tsx`
- Modify: `src/app/(app)/dashboard/page.tsx`
- Modify: `tests/dashboard.test.ts`

- [ ] Write failing dashboard tests for latest operational signals, highest-priority issues, and founder observations.
- [ ] Run `npm test -- --run tests/dashboard.test.ts` and confirm failures.
- [ ] Add dashboard feed query and compact dashboard component.
- [ ] Re-run targeted dashboard tests and confirm they pass.

### Task 4: Seed data and verification

**Files:**
- Modify: `supabase/seed/yog-os-nepal-fmcg-demo.sql`
- Modify: `tests/seed-pack.test.ts`

- [ ] Write/update seed-pack assertions for operations feed entries and category coverage.
- [ ] Run targeted seed tests and confirm failures if seed is missing.
- [ ] Add realistic Nepal FMCG operations feed seed entries.
- [ ] Run full `npm test -- --run`, `npm run lint`, and `npm run build`.
- [ ] Run local Supabase migration/seed and live smoke checks for `/operations-feed` and dashboard.
- [ ] Commit the verified implementation.
