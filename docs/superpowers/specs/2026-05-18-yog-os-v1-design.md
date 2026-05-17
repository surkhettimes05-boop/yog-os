# YOG OS v1 Design Specification

**Date:** 2026-05-18  
**Product:** YOG OS v1  
**Type:** Internal brand operations system for a Nepali snack business

## 1. Product Goal

YOG OS v1 is a lean internal operating system for managing the core commercial workflow of a snack brand:

`Products → Retailers → Orders → Stock Deduction → Inventory Logs → Dashboard`

The system should be simple, production-ready, and operationally useful from day one. It is not a public-facing product and should not include speculative modules beyond the approved v1 scope.

## 2. Technology Stack

- Next.js
- TypeScript
- Tailwind CSS
- Supabase
- Supabase Auth
- PostgreSQL

## 3. Architecture

YOG OS v1 will use a server-first Next.js architecture:

- App Router with five required routes:
  - `/login`
  - `/dashboard`
  - `/products`
  - `/retailers`
  - `/orders`
- Supabase Auth for login and session handling.
- Supabase PostgreSQL for all business data.
- Shared authenticated application shell with sidebar, top bar, and compact admin-oriented layouts.
- Server-side data loading where practical.
- Server actions for mutations such as create/update/cancel flows.
- Transactional order creation so all related records succeed or fail together.
- Authorization in v1: every authenticated user can access all modules.
- Future-ready role support through a minimal `profiles` table and permission-aware structure, without exposing role differences in v1.

## 4. Approved Data Model

### `products`

- `id`
- `sku`
- `name`
- `flavor`
- `pack_size`
- `mrp`
- `cost_price`
- `selling_price`
- `stock_quantity`
- `low_stock_threshold`
- `status`
- `created_at`
- `updated_at`

`stock_quantity` is the single source of truth for current product stock. Do not add a duplicate `current_stock` field.

Database constraints:

- `UNIQUE(sku)`
- `CHECK(stock_quantity >= 0)`
- `CHECK(cost_price >= 0)`
- `CHECK(selling_price >= 0)`
- `CHECK(low_stock_threshold >= 0)`

### `retailers`

- `id`
- `shop_name`
- `owner_name`
- `phone`
- `location`
- `shop_type`
- `notes`
- `status`
- `created_at`
- `updated_at`

Constrained values:

- `status`: `active | inactive | blocked`
- `shop_type`: `kirana | wholesaler | modern_trade | canteen | other`

### `orders`

- `id`
- `retailer_id`
- `order_date`
- `payment_status`
- `delivery_status`
- `total_amount`
- `created_at`
- `updated_at`

Constrained values:

- `payment_status`: `unpaid | partial | paid`
- `delivery_status`: `pending | confirmed | delivered | cancelled`

### `order_items`

- `id`
- `order_id`
- `product_id`
- `quantity`
- `unit_price`
- `line_total`
- `created_at`
- `updated_at`

Database constraints:

- `CHECK(quantity > 0)`

### `inventory_logs`

- `id`
- `product_id`
- `change_type`
- `quantity_change`
- `previous_quantity`
- `new_quantity`
- `reference_type`
- `reference_id`
- `notes`
- `created_at`

Constrained values for `change_type`:

- `sale`
- `restock`
- `adjustment`
- `return`
- `damage`

### `profiles`

- `id` linked to auth user
- minimal metadata required for future role support
- no role-based behavior is exposed in v1

## 5. Core Business Rules

### Products

- Product history must be preserved.
- Use status changes instead of hard deletion wherever possible.
- Low-stock thresholds are configured per product.
- Inactive products cannot be selected during order creation.
- Product rows should visually signal inventory risk:
  - warning state for low stock
  - critical state for severe shortage

### Retailers

- Retailer history must be preserved.
- Use `status` to soft-disable instead of deleting where possible.
- Blocked retailers cannot create new orders.

### Orders

Normal v1 order actions are only:

- create
- view
- cancel

Orders are immutable after creation. Do not allow arbitrary editing of order items once inventory has been deducted.

Order creation flow:

1. User creates an order with one or more items.
2. System validates available stock for every item.
3. If any item exceeds stock, the order is rejected.
4. If all items are valid:
   - create the order
   - create all order items
   - deduct product stock
   - create `inventory_logs` entries of type `sale`
5. The whole operation must succeed or fail transactionally.

Order cancellation flow:

1. User cancels an existing order.
2. System changes `delivery_status` to `cancelled`.
3. System restores the deducted stock.
4. System writes reversal inventory log entries.

Additional cancellation guarantees:

- Only non-cancelled orders may be cancelled.
- Cancellation is idempotent.
- Repeated cancellation attempts must not restore stock more than once.

There is no order delete action in the normal v1 UI.

### Inventory

- Stock must never fall below zero.
- Inventory logs are append-only audit records.
- Manual adjustments should be representable through supported `change_type` values even if the manual adjustment UI is not exposed in v1.

### Timestamps

- Every mutable business table uses both `created_at` and `updated_at`.
- `inventory_logs` remains append-only and uses only `created_at`.

## 6. Required Pages

### `/login`

- Email/password login with Supabase Auth.
- Unauthenticated users are redirected here.

### `/dashboard`

Cards and widgets:

- total retailers
- total products
- total orders
- total revenue
- total inventory value
- low-stock products

Metric definitions:

- **Total revenue** = sum of orders where `delivery_status != 'cancelled'`
- **Total inventory value** = `SUM(cost_price * stock_quantity)`

### `/products`

- Product listing
- Create product
- Edit product
- Soft-disable via status
- Visual low-stock highlighting

### `/retailers`

- Retailer listing
- Create retailer
- Edit retailer
- Soft-disable via status

### `/orders`

- Order listing
- Create order with multiple line items
- View order details
- Cancel order
- No direct edit after creation
- No delete action in the normal v1 UI

## 7. UI Direction

The UI should feel like a serious internal commerce tool:

- warm neutral background
- restrained borders
- dark readable text
- one clear accent color
- compact, information-dense tables
- clear empty states and validation messages
- clarity over novelty
- speed over visual effects

Reference feel:

- Linear
- Stripe Dashboard
- Notion admin density
- modern ERP-lite systems

Avoid:

- neon styling
- glassmorphism
- crypto-dashboard aesthetics
- decorative motion that does not improve operations

## 8. Error Handling

- Unauthenticated access redirects to `/login`.
- Form validation errors are shown inline.
- Insufficient stock blocks order creation with a clear explanation.
- Transaction failures should return actionable errors without partial writes.
- Cancelled orders should be visually distinct from active orders.

## 9. Verification Scope

The implementation should be verified for:

- auth redirect behavior
- successful login flow wiring
- product CRUD behavior with status preservation
- retailer CRUD behavior with status preservation
- order creation with multiple items
- blocked order when stock is insufficient
- stock deduction after order creation
- inventory log creation after order creation
- stock restoration after order cancellation
- inventory log reversal after cancellation
- dashboard metrics, including exclusion of cancelled revenue

## 10. Recommended Indexes

- `orders(retailer_id)`
- `orders(delivery_status)`
- `order_items(order_id)`
- `inventory_logs(product_id)`
- `products(status)`
- `retailers(status)`

## 11. Out of Scope for v1

- Role-based access differences in the UI
- Sales rep management
- Credit ledger / receivables management
- Purchase orders
- Supplier management
- Manual inventory adjustment UI
- Notifications
- Analytics beyond the approved dashboard cards
- Order editing after creation
- Order deletion in the normal UI

## 12. Final v1 Principle

YOG OS v1 should behave like a small but trustworthy brand operations system, not like a portfolio CRUD demo. The system should optimize for correctness, auditability, and operator clarity while staying intentionally narrow in scope. Prefer correctness and auditability over UI convenience.
