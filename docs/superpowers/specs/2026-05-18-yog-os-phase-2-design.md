# YOG OS Phase 2 Design Specification

**Date:** 2026-05-18  
**Product:** YOG OS v1 — Phase 2  
**Type:** Product research and market intelligence extension for the existing internal operations system

## 1. Product Goal

Phase 2 adds two focused modules to YOG OS:

- **Product Testing Lab** for structured product feedback
- **Field Reports** for preserving retailer visit observations and market memory

The goal is to extend YOG OS beyond operational execution into lightweight product learning while keeping the system simple, auditable, and consistent with existing v1 patterns.

## 2. Scope

Add two authenticated routes:

- `/product-tests`
- `/field-reports`

Add two new modules:

- Product Tests
- Field Reports

Add two new navigation entries in the authenticated app shell.

Do not change existing working flows except where shared navigation or approved schema support requires it.

## 3. Architecture

Phase 2 will follow the existing YOG OS server-first architecture:

- Next.js App Router routes under the authenticated app group
- Supabase/PostgreSQL tables for persistent data
- Server-side queries for page loads
- Server actions for create/update/archive flows
- Shared UI primitives and existing form/error patterns
- Database-side summary views for compact analytics
- RLS-preserving views and the same auditability-first design principles already used in v1

## 4. Module Behavior

### `/product-tests`

The Product Testing Lab supports:

- create
- view
- edit
- archive

It does **not** support hard delete.

Each product test is linked to an existing product.

The page includes lab-specific summary cards:

- average taste score
- average crunch score
- percentage who would buy again
- Latest Field Insight

The Latest Field Insight card is sourced from the newest non-archived field report because retailer observations are useful context for product decisions.

### `/field-reports`

Field Reports supports:

- create
- view
- edit
- archive

It does **not** support hard delete.

Each field report is linked to an existing retailer.

Field Reports should preserve market memory, not behave like disposable notes.

## 5. Data Model

### `product_tests`

- `id`
- `tester_name`
- `age_group`
- `product_id`
- `version_name`
- `taste_score`
- `crunch_score`
- `spice_score`
- `would_buy_again`
- `comments`
- `archived_at`
- `created_at`
- `updated_at`

Rules:

- `product_id` references `products(id)`
- score fields are constrained to the range `1–5`
- `would_buy_again` is boolean
- hard delete is blocked
- archived rows are preserved for history

### `field_reports`

- `id`
- `retailer_id`
- `visit_date`
- `competitor_products_seen`
- `retailer_feedback`
- `shelf_placement`
- `next_follow_up_date`
- `notes`
- `archived_at`
- `created_at`
- `updated_at`

Rules:

- `retailer_id` references `retailers(id)`
- hard delete is blocked
- archived rows are preserved for history

## 6. Supporting Database Views

### `product_test_summary`

Returns compact analytics for non-archived product tests:

- average taste score
- average crunch score
- percentage who would buy again

### `latest_field_report_feedback`

Returns the newest non-archived retailer feedback entry for use in the Product Testing Lab summary area.

All Phase 2 views must preserve underlying RLS semantics.

## 7. Business Rules

- Archived product tests and field reports are hidden from default lists.
- Archived records remain preserved and queryable for history.
- Product tests remain valid even if the linked product later becomes inactive.
- Field reports remain valid even if the linked retailer later becomes inactive or blocked.
- Existing products and retailers are not hard-deleted, so Phase 2 references remain historically stable.
- Prefer correctness and auditability over UI convenience.

## 8. UI Direction

Phase 2 uses the same design language as existing YOG OS pages:

- warm neutral background
- restrained borders
- compact tables
- shared form controls
- visible archive state
- inline validation feedback
- clear empty states
- operations-focused layout rather than decorative styling

No new visual system should be introduced.

## 9. Verification Scope

The implementation should be verified for:

- navigation links for both new routes
- validation of required product/retailer links
- validation of score bounds
- create/edit/archive flows for Product Tests
- create/edit/archive flows for Field Reports
- archived rows excluded from default lists
- archived rows preserved for historical access
- product tests still valid when linked products are inactive
- field reports still valid when linked retailers are inactive or blocked
- `product_test_summary` excludes archived rows
- `latest_field_report_feedback` selects the newest non-archived field report
- new forms follow the established accessibility/error patterns

## 10. Out of Scope

- hard delete flows for Product Tests or Field Reports
- automated recommendations from test scores
- charts beyond the four approved summary cards
- assignment workflows for field staff
- attachments or image uploads
- notification systems
- changes to existing Product, Retailer, Order, or Dashboard flows beyond necessary integration points

## 11. Final Phase 2 Principle

Phase 2 should make YOG OS better at remembering what the market taught the business. Product Tests and Field Reports are durable operating memory, not disposable notes.
