# Product Validation Intelligence Layer Design

## Goal

Add a centralized Product Validation workspace that turns YOG OS into a practical FMCG learning system by connecting flavor iteration, real consumption behavior, packaging quality, and reorder evidence.

## Product Principle

```txt
Learning workflows stay centralized.
Operational alerts get surfaced globally.
```

The four modules are part of one business loop:

```txt
Flavor iteration -> Consumption evidence -> Packaging evidence -> Reorder evidence
```

Together they answer the question:

> Does the product actually work in the market?

## Scope

### Add one new workspace

```txt
/product-validation
  - Flavor Iteration
  - Consumption Observations
  - Packaging Tests
  - Reorder Analysis
```

### Surface only high-signal outputs elsewhere

**Dashboard**
- best performing flavor
- fastest reorder flavor
- packaging issue alerts
- retailers with strongest repeat behavior

**Operations Intelligence**
- reorder trends
- repeat consumption signals
- validation summaries

## Data Model

### `flavor_versions`
- `id`
- `product_id`
- `version_name`
- `spice_level`
- `crunch_level`
- `salt_level`
- `timur_intensity`
- `notes`
- `created_at`

### `consumption_observations`
- `id`
- `tester_name`
- `flavor_version_id`
- `finished_pack`
- `shared_with_others`
- `asked_to_buy_again`
- `reaction_notes`
- `created_at`

### `packaging_tests`
- `id`
- `product_id`
- `test_type`
- `damage_found`
- `seal_quality`
- `moisture_issue`
- `shelf_visibility_score`
- `notes`
- `created_at`

### `reorder_analysis`
- `id`
- `retailer_id`
- `product_id`
- `days_to_reorder`
- `reorder_count`
- `payment_delay`
- `notes`
- `created_at`

### Relationships
- `flavor_versions.product_id -> products.id`
- `consumption_observations.flavor_version_id -> flavor_versions.id`
- `packaging_tests.product_id -> products.id`
- `reorder_analysis.retailer_id -> retailers.id`
- `reorder_analysis.product_id -> products.id`

## Analytics Layer

Prefer SQL views over duplicated client-side calculations.

### Core views

#### `flavor_performance_summary`
Per flavor version:
- average taste score from product tests where applicable
- average crunch score
- repeat intent percentage from consumption observations
- finished-pack percentage
- complaint count derived from negative reaction notes where practical
- linked product metadata

#### `packaging_issue_summary`
Per product:
- issue count
- moisture issue count
- damage count
- average shelf visibility score
- latest issue note

#### `reorder_behavior_summary`
Per product and/or retailer:
- average days to reorder
- reorder count
- payment delay signal
- strongest repeat retailers

#### `validation_dashboard_summary`
Compact summary for global surfaces:
- best performing flavor
- fastest reorder flavor/product
- packaging issue count
- strongest repeat retailer

The analytics layer should remain deterministic, readable, and easy to audit.

## Product Validation Workspace

One route:

```txt
/product-validation
```

### Workspace structure

1. Summary cards
   - best performing flavor
   - strongest repeat signal
   - packaging issue count
   - fastest reorder product/flavor

2. Four sections or tabs
   - Flavor Iteration
   - Consumption Observations
   - Packaging Tests
   - Reorder Analysis

3. Flavor comparison section
   - operational comparison table/cards, not charting
   - compare flavor versions using:
     - average taste score
     - crunch score
     - repeat intent %
     - complaint count
     - reorder rate / reorder speed
     - notes / feedback themes
   - use badges, directional indicators, and simple highlighting only

### UX rules
- keep forms compact
- keep tables recent-first and scannable
- avoid chart libraries
- avoid speculative analytics tooling
- optimize for quick operator decisions

## Dashboard Additions

Add concise, action-oriented signals only:
- best performing flavor
- fastest reorder flavor
- packaging issue alerts
- retailers with strongest repeat behavior

Do not move the full learning workflow into the dashboard.

## Operations Intelligence Additions

Extend the existing surface with:
- reorder trend summary
- repeat consumption signal
- validation summary block

Do not duplicate the entire Product Validation workspace here.

## Non-Goals

- no AI automation
- no forecasting engine
- no charting library
- no graph-heavy analytics dashboard
- no separate navigation pages for each learning submodule

## Testing Strategy

Add coverage for:
- schema contract and table presence
- validation query mappings
- workspace rendering
- flavor comparison rendering
- dashboard signal mapping
- operations intelligence validation summaries
- deterministic seeded data flows

Retain full local verification:
- tests
- lint
- production build
- live seeded route checks

## Design Decision

```txt
If the operator can make the decision faster with text/table comparison,
do not add charts.
```

For this phase:

```txt
clarity > visualization sophistication
```
