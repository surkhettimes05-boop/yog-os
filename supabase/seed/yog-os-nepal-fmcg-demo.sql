begin;

set session_replication_role = replica;

delete from public.competitor_reports where id in (
  select (md5('demo-competitor-report-' || n::text))::uuid from generate_series(1, 30) as n
);
delete from public.inventory_movements where id in (
  select (md5('demo-movement-' || n::text))::uuid from generate_series(1, 60) as n
);
delete from public.order_items where id in (
  select (md5('demo-order-item-' || n::text))::uuid from generate_series(1, 120) as n
);
delete from public.orders where id in (
  select (md5('demo-order-' || n::text))::uuid from generate_series(1, 60) as n
);
delete from public.product_tests where id in (
  select (md5('demo-product-test-' || n::text))::uuid from generate_series(1, 24) as n
);
delete from public.batches where batch_code like 'DEMO-BATCH-%';
delete from public.products where sku like 'DEMO-%';
delete from public.retailers where phone like 'DEMO-%';

set session_replication_role = origin;

insert into public.products (
  id, sku, name, flavor, pack_size, mrp, cost_price, selling_price,
  stock_quantity, low_stock_threshold, status
)
values
  ((md5('demo-product-1'))::uuid, 'DEMO-YOG-001', 'Masala Crunch', 'Masala', '50g', 30, 16, 24, 18, 24, 'active'),
  ((md5('demo-product-2'))::uuid, 'DEMO-YOG-002', 'Tomato Twist', 'Tomato', '50g', 30, 16, 24, 8, 18, 'active'),
  ((md5('demo-product-3'))::uuid, 'DEMO-YOG-003', 'Spicy Rings', 'Chilli', '60g', 40, 21, 32, 45, 20, 'active'),
  ((md5('demo-product-4'))::uuid, 'DEMO-YOG-004', 'Cheese Bites', 'Cheese', '45g', 35, 18, 28, 14, 16, 'active'),
  ((md5('demo-product-5'))::uuid, 'DEMO-YOG-005', 'Salted Sticks', 'Salted', '70g', 35, 17, 27, 60, 20, 'active'),
  ((md5('demo-product-6'))::uuid, 'DEMO-YOG-006', 'Lemon Chips', 'Lemon', '50g', 30, 16, 24, 5, 12, 'active')
on conflict (sku) do nothing;

insert into public.retailers (
  id, shop_name, owner_name, phone, location, shop_type, notes, status
)
select
  (md5('demo-retailer-' || n::text))::uuid,
  'DEMO Retailer ' || lpad(n::text, 2, '0'),
  'Owner ' || n,
  'DEMO-' || lpad(n::text, 3, '0'),
  (array['Kathmandu','Lalitpur','Bhaktapur','Pokhara','Biratnagar','Bharatpur'])[((n - 1) % 6) + 1],
  (array['kirana','wholesaler','modern_trade','canteen'])[((n - 1) % 4) + 1]::public.shop_type,
  'Seeded demo retailer',
  case when n in (8, 19, 33, 47, 58, 64) then 'inactive'::public.retailer_status else 'active'::public.retailer_status end
from generate_series(1, 64) as n
on conflict (id) do nothing;

insert into public.batches (
  id, batch_code, product_id, production_date, expiry_date,
  quantity_produced, quantity_remaining, production_cost
)
select
  (md5('demo-batch-' || n::text))::uuid,
  'DEMO-BATCH-' || lpad(n::text, 2, '0'),
  (md5('demo-product-' || (((n - 1) % 6) + 1)::text))::uuid,
  date '2026-03-01' + ((n - 1) * interval '7 days'),
  date '2026-09-01' + ((n - 1) * interval '7 days'),
  120 + n * 5,
  greatest(5, 120 - n * 3),
  1800 + n * 100
from generate_series(1, 12) as n
on conflict (batch_code) do nothing;

insert into public.orders (
  id, retailer_id, order_date, payment_status, delivery_status, total_amount
)
select
  (md5('demo-order-' || n::text))::uuid,
  (md5('demo-retailer-' || (((n - 1) % 40) + 1)::text))::uuid,
  date '2026-03-01' + ((n - 1) * interval '2 days'),
  case when n % 9 = 0 then 'unpaid'::public.payment_status when n % 5 = 0 then 'partial'::public.payment_status else 'paid'::public.payment_status end,
  case when n % 17 = 0 then 'cancelled'::public.delivery_status when n % 3 = 0 then 'delivered'::public.delivery_status else 'confirmed'::public.delivery_status end,
  0
from generate_series(1, 60) as n;

insert into public.order_items (
  id, order_id, product_id, quantity, unit_price, line_total
)
select
  (md5('demo-order-item-' || n::text))::uuid,
  (md5('demo-order-' || (((n - 1) / 2) + 1)::text))::uuid,
  (md5('demo-product-' || case when n % 4 = 0 then 2 when n % 5 = 0 then 6 else 1 end::text))::uuid,
  case when n % 4 = 0 then 18 when n % 5 = 0 then 12 else 24 end,
  case when n % 4 = 0 then 24 when n % 5 = 0 then 24 else 24 end,
  case when n % 4 = 0 then 432 when n % 5 = 0 then 288 else 576 end
from generate_series(1, 120) as n;

set session_replication_role = replica;

update public.orders o
set total_amount = s.total_amount
from (
  select order_id, sum(line_total) as total_amount
  from public.order_items
  where order_id in (select (md5('demo-order-' || n::text))::uuid from generate_series(1, 60) as n)
  group by order_id
) s
where o.id = s.order_id;

set session_replication_role = origin;

insert into public.inventory_movements (
  id, product_id, batch_id, movement_type, quantity, source, destination, notes
)
select
  (md5('demo-movement-' || n::text))::uuid,
  (md5('demo-product-' || (((n - 1) % 6) + 1)::text))::uuid,
  (md5('demo-batch-' || (((n - 1) % 12) + 1)::text))::uuid,
  case when n % 11 = 0 then 'damage'::public.inventory_movement_type when n % 7 = 0 then 'return'::public.inventory_movement_type else 'dispatch'::public.inventory_movement_type end,
  4 + (n % 9),
  case when n % 7 = 0 then 'retailer' else 'warehouse' end,
  case when n % 7 = 0 then 'warehouse' else 'retailer' end,
  'Seeded demo movement'
from generate_series(1, 60) as n;

insert into public.competitor_reports (
  id, retailer_id, competitor_brand, product_name, price, shelf_visibility, retailer_feedback, notes
)
select
  (md5('demo-competitor-report-' || n::text))::uuid,
  (md5('demo-retailer-' || (((n - 1) % 24) + 1)::text))::uuid,
  case when n % 2 = 0 then 'Wai Wai' else 'KurKure' end,
  case when n % 2 = 0 then 'Classic Noodles' else 'Masala Puffs' end,
  case when n % 2 = 0 then 25 else 35 end,
  (array['eye_level','mid_shelf','low_shelf','not_visible'])[((n - 1) % 4) + 1]::public.shelf_visibility,
  case when n % 3 = 0 then 'Customer pull increasing' else 'Stable movement' end,
  'Seeded competitor observation'
from generate_series(1, 30) as n;

insert into public.product_tests (
  id, tester_name, age_group, product_id, version_name, taste_score, crunch_score,
  spice_score, would_buy_again, comments
)
select
  (md5('demo-product-test-' || n::text))::uuid,
  'Tester ' || n,
  (array['13-17','18-24','25-34','35+'])[((n - 1) % 4) + 1],
  (md5('demo-product-' || (((n - 1) % 6) + 1)::text))::uuid,
  'v' || (((n - 1) % 3) + 1),
  3 + (n % 3),
  3 + ((n + 1) % 3),
  2 + ((n + 2) % 4),
  n % 4 <> 0,
  'Seeded sensory feedback'
from generate_series(1, 24) as n;

commit;
