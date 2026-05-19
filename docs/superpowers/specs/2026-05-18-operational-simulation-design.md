# Operational Simulation Phase Design

## Goal

Stress-test YOG OS with realistic Nepal FMCG operating data so the product can be evaluated as a daily operator control panel rather than a collection of empty screens.

## Core Direction

Proceed with:

1. deterministic Nepal FMCG seed pack
2. actionable dashboard refactor
3. simple server-driven filters
4. integration hardening across real workflows

Do not add futuristic AI systems in this phase.

## Architectural Rule

```txt
Migrations define schema.
Seed pack defines demo/business story.
Never mix them.
```

The simulation must be delivered as a repeatable operational seed pack, not as a product feature and not as a migration-time data dump.

## Seed Pack Design

### File structure

```txt
supabase/seed/
  yog-os-nepal-fmcg-demo.sql
  README.md
```

### Idempotency requirements

The seed pack must be idempotent:

- safe to rerun
- clears or replaces only demo-owned records
- does not corrupt real or manually created development data unless an explicit reset is requested
- uses stable IDs or stable natural keys

If the existing schema can support it cleanly, add a `demo_data_tag` or `seed_batch_id` field to demo-owned tables to identify seeded records safely. If adding fields would be too invasive, use stable IDs or stable natural-key conventions instead.

### Dataset profile

The seed pack should generate a stable Nepal FMCG business story with:

- 50–100 retailers
- multiple product SKUs
- realistic order history
- inventory movements
- competitor reports
- product test entries

The dataset should cover:

- cities such as Kathmandu, Lalitpur, Bhaktapur, Pokhara, Biratnagar, and Bharatpur
- retailer mix across kirana, wholesaler, modern trade, and canteen
- repeat retailers
- inactive retailers
- delayed payments
- fast-moving SKUs
- low-stock situations
- competitor shelf visibility changes over time

The seeded records should connect across modules rather than behaving like isolated examples.

## Dashboard Product Direction

The dashboard should become a daily operator control panel:

- no vanity counters
- no decorative charts
- no reporting museum

It should prioritize what needs attention today.

### Preferred dashboard signals

- low stock alerts
- delayed payment alerts
- inactive retailer alerts
- reorder behavior
- top-moving SKU

Keep only summary metrics that help frame operator decisions. Remove metrics that do not change action.

### Readability goals

- improve scanability
- make alert severity obvious
- tighten copy
- surface decision-relevant context close to the alert itself

## Filtering Strategy

Add simple server-driven filters where they improve decisions:

- city
- product
- retailer type
- date range

Do not make every module filterable just because filters exist. Add filters only where they materially improve operator decisions.

Likely first-use surfaces:

- dashboard alerts and summaries
- order-related operational views
- intelligence views where location, product, or retailer segmentation changes the next action

Avoid introducing heavy client-side state management unless the current app architecture demands it.

## Integration Hardening

Use the seed pack to expose and fix weak joints across:

- orders
- retailers
- inventory
- competitor reports
- product tests
- dashboard analytics
- operations intelligence

The seeded business story should remain coherent end to end:

- low-stock products should align with product stock
- top movers should align with order history
- reorder metrics should align with repeat order patterns
- inactive retailer alerts should align with account behavior
- competitor visibility changes should align with report history

## Manual Workflow Verification

Run the app locally against the seeded dataset and manually verify:

- dashboard readability and alert usefulness
- filter behavior
- realistic order workflows
- inventory workflows
- competitor report flows
- product test flows
- cross-module consistency of the seeded story

Fix any UX, TypeScript, database, or state-management issues uncovered during those flows.

## Non-Goals

- futuristic AI systems
- forecasting
- automation engines
- decorative charts
- making every module filterable by default
- adding simulation-generation UI inside the product

## Testing Strategy

Add coverage for:

- idempotent seed-pack expectations where practical
- new dashboard query behavior
- filtering behavior
- delayed-payment alert logic
- integration of seeded analytics assumptions

Retain existing lint, test, and build verification.

## Design Constraints

- preserve explicit writes through existing forms and server actions
- keep the simulation pack deterministic
- use realistic business data to improve decision quality, not just visual fullness
- prefer small operational improvements over broad speculative redesign
