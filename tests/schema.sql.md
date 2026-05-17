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

## Tables

### `profiles`

- `id` linked to `auth.users(id)`
- future-facing profile metadata
- `created_at`, `updated_at`

### `products`

- Fields: `id`, `sku`, `name`, `flavor`, `pack_size`, `mrp`, `cost_price`,
  `selling_price`, `stock_quantity`, `low_stock_threshold`, `status`,
  `created_at`, `updated_at`
- `sku` is unique
- Checks:
  - `stock_quantity >= 0`
  - `cost_price >= 0`
  - `selling_price >= 0`
  - `low_stock_threshold >= 0`

### `retailers`

- Fields: `id`, `shop_name`, `owner_name`, `phone`, `location`, `shop_type`,
  `notes`, `status`, `created_at`, `updated_at`

### `orders`

- Fields: `id`, `retailer_id`, `order_date`, `payment_status`,
  `delivery_status`, `total_amount`, `created_at`, `updated_at`
- `retailer_id` references `retailers(id)`

### `order_items`

- Fields: `id`, `order_id`, `product_id`, `quantity`, `unit_price`,
  `line_total`, `created_at`, `updated_at`
- `quantity > 0`

### `inventory_logs`

- Append-only fields: `id`, `product_id`, `change_type`, `quantity_change`,
  `previous_quantity`, `new_quantity`, `reference_type`, `reference_id`,
  `notes`, `created_at`
- No `updated_at`

## Indexes

- `orders(retailer_id)`
- `orders(delivery_status)`
- `order_items(order_id)`
- `inventory_logs(product_id)`
- `products(status)`
- `retailers(status)`

## Shared Behavior

- Mutable business tables use an `updated_at` trigger helper.
- Row-level security is enabled for all app tables.
- Authenticated users may use v1 data access policies.
- `inventory_logs` remains append-only: authenticated users may read and insert,
  but not update or delete logs.

## RPCs

### `create_order_with_items(...)`

- Accepts one retailer and one or more order items in a single transaction.
- Rejects blocked retailers.
- Rejects inactive products.
- Rejects insufficient stock.
- Creates the order, order items, stock deductions, and `sale` inventory logs
  atomically.

### `cancel_order(...)`

- Cancels an order transactionally.
- Is idempotent.
- Repeated cancellation attempts do not restore stock twice.
- Restores stock once and writes reversal inventory logs using `return`.

## Reporting Rule

- Revenue queries later in the app must exclude orders whose
  `delivery_status = 'cancelled'`.
