# Operations Intelligence Phase Design

## Goal

Add an Operations Intelligence phase to YOG OS that helps operators monitor inventory health, retailer reorder behavior, and competitor signals without turning every analytical concern into its own standalone module.

## Product Shape

YOG OS will add:

1. **Operations Intelligence** as the single intelligence-layer dashboard
2. **Inventory** as a high-frequency workflow for batch tracking and inventory movement logging
3. **Competitor Reports** as a high-frequency workflow for recording field intelligence

Retailer reorder intelligence will remain inside the Operations Intelligence dashboard for now because it is primarily analytical, not yet a dedicated workflow.

## Navigation

Add these navigation items:

- Operations Intelligence
- Inventory
- Competitor Reports

Do **not** add separate top-level pages for Batch Intelligence, Retailer Reorder Intelligence, or Competitor Intelligence until usage proves they need independent modules.

## Data Model

### New tables

#### `batches`

- `id`
- `batch_code`
- `product_id`
- `production_date`
- `expiry_date`
- `quantity_produced`
- `quantity_remaining`
- `production_cost`
- `created_at`

#### `inventory_movements`

- `id`
- `product_id`
- `batch_id`
- `movement_type`
- `quantity`
- `source`
- `destination`
- `notes`
- `created_at`

#### `competitor_reports`

- `id`
- `retailer_id`
- `competitor_brand`
- `product_name`
- `price`
- `shelf_visibility`
- `retailer_feedback`
- `notes`
- `created_at`

### Supporting analytics views

Add database views for:

- average reorder cycle
- repeat retailer percentage
- top moving SKU
- inactive retailers

Reuse the existing low-stock view rather than duplicating that logic.

## Workflow Design

### Inventory

The Inventory page is operational, not analytical:

- create batches
- record inventory movements
- review recent movements
- see remaining quantity by batch

The first version should stay intentionally simple:

- no forecasting
- no batch allocation automation
- no warehouse transfer engine
- no expiry workflow beyond storing dates and showing them

### Competitor Reports

The Competitor Reports page is a quick-capture workflow:

- choose retailer
- enter competitor brand and product name
- record price, shelf visibility, retailer feedback, and notes
- review recent reports

Keep the form concise and usable from the field.

## Operations Intelligence Dashboard

The dashboard should surface:

- average reorder cycle
- repeat retailer %
- top moving SKU
- low stock products
- inactive retailers

Presentation should remain clean and operational-focused:

- compact KPI cards
- short alert lists
- avoid decorative charts unless the data later proves they are useful

## Error Handling and Constraints

- Validate all form input on the server action layer before writes.
- Preserve the existing YOG OS pattern of returning actionable field errors instead of throwing for expected validation failures.
- Keep stock changes auditable through movement records.
- Avoid hidden automation that mutates stock without an explicit operator action in this phase.

## Testing Strategy

Add focused coverage for:

- schema and analytics views
- batch validation and creation
- movement validation and logging
- competitor report validation and creation
- dashboard analytics queries
- navigation visibility
- rendering of alert lists and workflow pages

Use the existing Vitest + Testing Library patterns already present in the repo.

## Non-Goals

- demand forecasting
- automatic reorder recommendations
- separate thin pages for each intelligence sub-area
- batch reservation/allocation logic
- charts beyond what is needed to present the requested dashboard metrics

## Implementation Notes

- Follow existing feature folder patterns under `src/features/*`
- Keep the current database-first analytics approach by adding views to the migration
- Prefer small, focused components over one large Operations Intelligence file
- Reuse existing UI primitives and card/list patterns to keep the interface coherent
