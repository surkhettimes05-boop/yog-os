# YOG OS v1 Schema Contract

This contract is the expected behavior for the first database migration. It is
written before the migration so the SQL implementation has an explicit target.

## Enums

- `product_status`: `active`, `inactive`
- `retailer_status`: `active`, `inactive`, `blocked`
- `shop_type`: `kirana`, `wholesaler`, `modern_trade`, `canteen`, `other`
- `payment_status`: `unpaid`, `partial`, `paid`
- `delivery_status`: `pending`, `confirmed`, `delivered`, `cancelled`
- `inventory_change_type`: `sale`, `restock`, `adjustment`, `return`, `damage`
- `inventory_movement_type`: `production`, `dispatch`, `return`, `damage`, `adjustment`
- `shelf_visibility`: `eye_level`, `mid_shelf`, `low_shelf`, `not_visible`

## Tables

### `profiles`

- `id` linked to `auth.users(id)`
- `role` is minimal future-facing metadata, defaults to `member`, and does not
  change v1 authorization behavior
- Authenticated users may only read and update their own profile row.
- Ordinary authenticated policy paths cannot change `role`; future role changes
  require a privileged path.
- `created_at`, `updated_at`

### `products`

- Fields: `id`, `sku`, `name`, `flavor`, `pack_size`, `mrp`, `cost_price`,
  `selling_price`, `stock_quantity`, `low_stock_threshold`, `status`,
  `created_at`, `updated_at`
- `sku` is unique
- Checks:
  - `mrp >= 0`
  - `stock_quantity >= 0`
  - `cost_price >= 0`
  - `selling_price >= 0`
  - `low_stock_threshold >= 0`
- Product history is preserved: use `status` for soft-disabling; hard deletes
  are rejected at the database layer

### `retailers`

- Fields: `id`, `shop_name`, `owner_name`, `phone`, `location`, `shop_type`,
  `notes`, `status`, `created_at`, `updated_at`
- Retailer history is preserved: use `status` for soft-disabling; hard deletes
  are rejected at the database layer

### `orders`

- Fields: `id`, `retailer_id`, `order_date`, `payment_status`,
  `delivery_status`, `total_amount`, `created_at`, `updated_at`
- `retailer_id` references `retailers(id)`
- Immutable after creation except the intended cancellation transition inside
  `cancel_order(...)`
- Direct authenticated writes are not allowed; order creation and cancellation
  must go through RPCs

### `order_items`

- Fields: `id`, `order_id`, `product_id`, `quantity`, `unit_price`,
  `line_total`, `created_at`, `updated_at`
- `quantity > 0`
- Immutable after creation
- Direct authenticated writes are not allowed; inserts happen only through
  `create_order_with_items(...)`

### `inventory_logs`

- Append-only fields: `id`, `product_id`, `change_type`, `quantity_change`,
  `previous_quantity`, `new_quantity`, `reference_type`, `reference_id`,
  `notes`, `created_at`
- No `updated_at`

### `product_tests`

- Fields: `id`, `tester_name`, `age_group`, `product_id`, `version_name`,
  `taste_score`, `crunch_score`, `spice_score`, `would_buy_again`, `comments`,
  `archived_at`, `created_at`, `updated_at`
- `product_id` references `products(id)`
- Score checks:
  - `taste_score between 1 and 5`
  - `crunch_score between 1 and 5`
  - `spice_score between 1 and 5`
- Product test history is preserved: archive with `archived_at`; hard deletes
  are rejected at the database layer

### `field_reports`

- Fields: `id`, `retailer_id`, `visit_date`, `competitor_products_seen`,
  `retailer_feedback`, `shelf_placement`, `next_follow_up_date`, `notes`,
  `archived_at`, `created_at`, `updated_at`
- `retailer_id` references `retailers(id)`
- Field-report history is preserved: archive with `archived_at`; hard deletes
  are rejected at the database layer

### `batches`

- Fields: `id`, `batch_code`, `product_id`, `production_date`, `expiry_date`,
  `quantity_produced`, `quantity_remaining`, `production_cost`, `created_at`
- `product_id` references `products(id)`
- `batch_code` is unique

### `inventory_movements`

- Fields: `id`, `product_id`, `batch_id`, `movement_type`, `quantity`, `source`,
  `destination`, `notes`, `created_at`
- `product_id` references `products(id)`
- `batch_id` references `batches(id)`
- Writes remain explicit operator actions in this phase

### `competitor_reports`

- Fields: `id`, `retailer_id`, `competitor_brand`, `product_name`, `price`,
  `shelf_visibility`, `retailer_feedback`, `notes`, `created_at`
- `retailer_id` references `retailers(id)`

## Indexes

- `orders(retailer_id)`
- `orders(delivery_status)`
- `order_items(order_id)`
- `inventory_logs(product_id)`
- `products(status)`
- `retailers(status)`
- `product_tests(product_id)`
- `product_tests(archived_at)`
- `product_tests(created_at desc)`
- `field_reports(retailer_id)`
- `field_reports(archived_at)`
- `field_reports(visit_date desc)`
- `field_reports(next_follow_up_date)`
- `batches(product_id)`
- `inventory_movements(product_id)`
- `inventory_movements(batch_id)`
- `competitor_reports(retailer_id)`

## Shared Behavior

- Mutable business tables use an `updated_at` trigger helper.
- Row-level security is enabled for all app tables.
- Authenticated users may manage products and retailers directly for v1.
- Authenticated users may manage product tests and field reports directly, but
  both modules preserve history through archiving rather than deletion.
- Direct product management cannot change `stock_quantity`; stock mutations are
  reserved for transactional inventory functions.
- Direct product inserts start at zero stock; nonzero opening stock must use the
  audited product-creation RPC.
- Authenticated users may read orders and order items, but transactional RPCs are
  the only normal path for order creation or cancellation.
- `inventory_logs` remains append-only: authenticated users may read logs
  directly, while writes happen only inside transactional functions.
- Implementation hardening also constrains:
  - `total_amount >= 0`
  - `unit_price >= 0`
  - `line_total >= 0`
  - `previous_quantity >= 0`
  - `new_quantity >= 0`

## Dashboard Views

### `low_stock_products`

- Centralizes the low-stock definition for dashboard consumers.
- Uses the true column-to-column predicate
  `stock_quantity <= low_stock_threshold`.
- Uses security-invoker view semantics so underlying table RLS still applies.

### `dashboard_summary`

- Returns compact aggregate values for:
  - `total_retailers`
  - `total_products`
  - `total_orders`
  - `total_revenue`
  - `total_inventory_value`
  - `low_stock_count`
- Excludes cancelled orders from `total_revenue`.
- Reuses `low_stock_products` for `low_stock_count` so the dashboard summary and
  low-stock list cannot drift.
- Uses security-invoker view semantics so underlying table RLS still applies.

### `product_test_summary`

- Returns compact aggregate values for non-archived product tests:
  - `average_taste_score`
  - `average_crunch_score`
  - `would_buy_again_percentage`
- Uses security-invoker view semantics so underlying table RLS still applies.

### `latest_field_insight`

- Returns the newest non-archived field report for Product Testing Lab context.
- Uses `visit_date desc`, then `created_at desc` to select the latest report.
- Uses security-invoker view semantics so underlying table RLS still applies.

### `operations_intelligence_summary`

- Returns compact aggregate values for:
  - `average_reorder_cycle_days`
  - `repeat_retailer_percentage`
  - `top_moving_sku`
- Excludes cancelled orders from reorder calculations.
- Uses security-invoker view semantics so underlying table RLS still applies.

### `inactive_retailers`

- Returns retailers whose `status = 'inactive'`.
- Uses security-invoker view semantics so underlying table RLS still applies.

## RPCs

### `create_product_with_opening_stock(...)`

- Creates one product and its opening stock atomically.
- Records opening stock in `inventory_logs` as an auditable `restock` entry.
- Supports zero opening stock without inventing a stock movement log.
- Preserves the later direct-stock-edit protection model.

### `create_order_with_items(...)`

- Accepts one retailer and one or more order items in a single transaction.
- Rejects `cancelled` as an order-creation delivery status.
- Rejects blocked retailers.
- Rejects inactive products.
- Rejects insufficient stock.
- Locks product rows in deterministic product-id order.
- Creates the order, order items, stock deductions, and `sale` inventory logs
  atomically.

### `cancel_order(...)`

- Cancels an order transactionally.
- Is idempotent.
- Repeated cancellation attempts do not restore stock twice.
- Restores stock once and writes reversal inventory logs using `return`.
- Locks restored product rows in deterministic product-id order.

## Reporting Rule

- Revenue queries later in the app must exclude orders whose
  `delivery_status = 'cancelled'`.

## Content Engine and AI Insights

- `content_ideas`
  - status values: `idea`, `drafted`, `approved`, `posted`
  - archived rows are preserved
  - hard deletes are blocked
- `ai_insights`
  - priority values: `low`, `medium`, `high`
  - `source_module` remains text
  - archived rows are preserved
  - hard deletes are blocked
