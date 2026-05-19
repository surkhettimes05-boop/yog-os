# Operations Intelligence Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add an Operations Intelligence phase with one intelligence dashboard plus Inventory and Competitor Reports workflow pages.

**Architecture:** Extend the existing database-first pattern with three new tables and supporting analytics views, then add focused feature folders for inventory, competitor reports, and operations intelligence. Reuse the current server-action and card/list UI conventions so the phase feels native to YOG OS and remains intentionally simple.

**Tech Stack:** Next.js App Router, React 19, TypeScript, Supabase/PostgreSQL, Zod, Vitest, Testing Library

---

### Task 1: Schema, validation, and navigation

**Files:**
- Modify: `supabase/migrations/202605180001_yog_os_v1.sql`
- Modify: `src/lib/validation.ts`
- Modify: `src/components/app-shell.tsx`
- Modify: `tests/schema.sql.md`
- Modify: `tests/navigation.test.tsx`

- [ ] **Step 1: Write failing tests for the new navigation links and validation schemas**
- [ ] **Step 2: Run targeted tests and confirm failure**
- [ ] **Step 3: Add `batches`, `inventory_movements`, `competitor_reports`, supporting indexes/views, and new Zod schemas**
- [ ] **Step 4: Update app navigation**
- [ ] **Step 5: Re-run targeted tests and confirm pass**

### Task 2: Inventory workflow

**Files:**
- Create: `src/app/(app)/inventory/page.tsx`
- Create: `src/features/inventory/actions.ts`
- Create: `src/features/inventory/queries.ts`
- Create: `src/features/inventory/types.ts`
- Create: `src/features/inventory/batch-form.tsx`
- Create: `src/features/inventory/movement-form.tsx`
- Create: `src/features/inventory/batch-table.tsx`
- Create: `src/features/inventory/movement-table.tsx`
- Create: `tests/inventory.test.tsx`

- [ ] **Step 1: Write failing tests for batch creation, movement logging, and page rendering**
- [ ] **Step 2: Run targeted tests and confirm failure**
- [ ] **Step 3: Implement minimal server actions, queries, forms, and tables**
- [ ] **Step 4: Re-run targeted tests and confirm pass**

### Task 3: Competitor reports workflow

**Files:**
- Create: `src/app/(app)/competitor-reports/page.tsx`
- Create: `src/features/competitor-reports/actions.ts`
- Create: `src/features/competitor-reports/queries.ts`
- Create: `src/features/competitor-reports/types.ts`
- Create: `src/features/competitor-reports/competitor-report-form.tsx`
- Create: `src/features/competitor-reports/competitor-report-table.tsx`
- Create: `tests/competitor-reports.test.tsx`

- [ ] **Step 1: Write failing tests for report creation and page rendering**
- [ ] **Step 2: Run targeted tests and confirm failure**
- [ ] **Step 3: Implement minimal server action, query layer, form, and table**
- [ ] **Step 4: Re-run targeted tests and confirm pass**

### Task 4: Operations intelligence dashboard

**Files:**
- Create: `src/app/(app)/operations-intelligence/page.tsx`
- Create: `src/features/operations-intelligence/queries.ts`
- Create: `src/features/operations-intelligence/kpi-cards.tsx`
- Create: `src/features/operations-intelligence/inactive-retailer-list.tsx`
- Create: `tests/operations-intelligence.test.ts`

- [ ] **Step 1: Write failing tests for analytics mapping and dashboard rendering**
- [ ] **Step 2: Run targeted tests and confirm failure**
- [ ] **Step 3: Implement analytics queries and clean operational UI**
- [ ] **Step 4: Re-run targeted tests and confirm pass**

### Task 5: Local verification and commit

**Files:**
- Modify as needed based on verification findings

- [ ] **Step 1: Run `npm test -- --run`**
- [ ] **Step 2: Run `npm run build`**
- [ ] **Step 3: Start the app locally and manually verify navigation plus `/operations-intelligence`, `/inventory`, and `/competitor-reports` workflows**
- [ ] **Step 4: Fix any errors found**
- [ ] **Step 5: Commit the completed phase**
