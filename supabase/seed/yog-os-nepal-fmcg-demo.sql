begin;

set session_replication_role = replica;

delete from public.operations_feed where id in (
  select (md5('demo-operations-feed-' || n::text))::uuid from generate_series(1, 10) as n
);
delete from public.consumption_observations where id in (
  select (md5('demo-consumption-observation-' || n::text))::uuid from generate_series(1, 12) as n
);
delete from public.packaging_tests where id in (
  select (md5('demo-packaging-test-' || n::text))::uuid from generate_series(1, 8) as n
);
delete from public.reorder_analysis where id in (
  select (md5('demo-reorder-analysis-' || n::text))::uuid from generate_series(1, 10) as n
);
delete from public.flavor_versions where id in (
  select (md5('demo-flavor-version-' || n::text))::uuid from generate_series(1, 4) as n
);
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
  select (md5('demo-product-test-' || n::text))::uuid from generate_series(1, 36) as n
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

insert into public.product_tests (
  id, tester_name, age_group, product_id, version_name, taste_score, crunch_score,
  spice_score, would_buy_again, comments
)
values
  ((md5('demo-product-test-25'))::uuid, 'Asha', '18-24', (md5('demo-product-1'))::uuid, 'Base Masala v1', 3, 4, 3, false, 'Balanced but not memorable'),
  ((md5('demo-product-test-26'))::uuid, 'Bikash', '25-34', (md5('demo-product-1'))::uuid, 'Base Masala v1', 3, 4, 3, false, 'Needs brighter spice'),
  ((md5('demo-product-test-27'))::uuid, 'Kabita', '18-24', (md5('demo-product-1'))::uuid, 'Base Masala v1', 4, 4, 3, true, 'Good crunch, mild finish'),
  ((md5('demo-product-test-28'))::uuid, 'Nima', '25-34', (md5('demo-product-1'))::uuid, 'Timur Lift v2', 5, 5, 4, true, 'Distinctive timur note'),
  ((md5('demo-product-test-29'))::uuid, 'Saraswati', '18-24', (md5('demo-product-1'))::uuid, 'Timur Lift v2', 5, 4, 4, true, 'Would buy again after school'),
  ((md5('demo-product-test-30'))::uuid, 'Rojan', '25-34', (md5('demo-product-1'))::uuid, 'Timur Lift v2', 4, 5, 4, true, 'Strong repeat signal'),
  ((md5('demo-product-test-31'))::uuid, 'Mina', '18-24', (md5('demo-product-2'))::uuid, 'Tangy Tomato v1', 4, 4, 2, true, 'Family-friendly profile'),
  ((md5('demo-product-test-32'))::uuid, 'Prakash', '35+', (md5('demo-product-2'))::uuid, 'Tangy Tomato v1', 4, 3, 2, true, 'Easy everyday snack'),
  ((md5('demo-product-test-33'))::uuid, 'Laxmi', '25-34', (md5('demo-product-2'))::uuid, 'Tangy Tomato v1', 3, 4, 2, false, 'Good but ordinary'),
  ((md5('demo-product-test-34'))::uuid, 'Rita', '18-24', (md5('demo-product-6'))::uuid, 'Lemon Zing v1', 3, 3, 2, false, 'Too soft after transit'),
  ((md5('demo-product-test-35'))::uuid, 'Suman', '25-34', (md5('demo-product-6'))::uuid, 'Lemon Zing v1', 3, 3, 2, false, 'Moisture affected crunch'),
  ((md5('demo-product-test-36'))::uuid, 'Gita', '35+', (md5('demo-product-6'))::uuid, 'Lemon Zing v1', 4, 3, 2, true, 'Flavor liked despite pack issue');

insert into public.flavor_versions (
  id, product_id, version_name, spice_level, crunch_level, salt_level,
  timur_intensity, notes, created_at
)
values
  ((md5('demo-flavor-version-1'))::uuid, (md5('demo-product-1'))::uuid, 'Base Masala v1', 3, 4, 3, 1, 'Original Kathmandu kirana pilot', timestamptz '2026-04-01 09:00:00+05:45'),
  ((md5('demo-flavor-version-2'))::uuid, (md5('demo-product-1'))::uuid, 'Timur Lift v2', 4, 5, 3, 4, 'Sharper timur finish after first-market feedback', timestamptz '2026-04-12 09:00:00+05:45'),
  ((md5('demo-flavor-version-3'))::uuid, (md5('demo-product-2'))::uuid, 'Tangy Tomato v1', 2, 4, 3, 1, 'Broad household appeal test', timestamptz '2026-04-05 09:00:00+05:45'),
  ((md5('demo-flavor-version-4'))::uuid, (md5('demo-product-6'))::uuid, 'Lemon Zing v1', 2, 3, 2, 1, 'Flavor acceptable; packaging under review', timestamptz '2026-04-08 09:00:00+05:45');

insert into public.consumption_observations (
  id, tester_name, flavor_version_id, finished_pack, shared_with_others,
  asked_to_buy_again, reaction_notes, created_at
)
values
  ((md5('demo-consumption-observation-1'))::uuid, 'Asha', (md5('demo-flavor-version-1'))::uuid, true, true, false, 'Finished pack but asked for a stronger finish.', timestamptz '2026-04-03 15:00:00+05:45'),
  ((md5('demo-consumption-observation-2'))::uuid, 'Bikash', (md5('demo-flavor-version-1'))::uuid, true, false, false, 'Good crunch; did not request another pack.', timestamptz '2026-04-04 15:00:00+05:45'),
  ((md5('demo-consumption-observation-3'))::uuid, 'Kabita', (md5('demo-flavor-version-1'))::uuid, true, true, true, 'Shared with cousins and asked to buy again.', timestamptz '2026-04-05 15:00:00+05:45'),
  ((md5('demo-consumption-observation-4'))::uuid, 'Nima', (md5('demo-flavor-version-2'))::uuid, true, true, true, 'Repeat request after Kathmandu kirana sampling.', timestamptz '2026-04-14 15:00:00+05:45'),
  ((md5('demo-consumption-observation-5'))::uuid, 'Saraswati', (md5('demo-flavor-version-2'))::uuid, true, false, true, 'Finished quickly and requested another flavor pack.', timestamptz '2026-04-15 15:00:00+05:45'),
  ((md5('demo-consumption-observation-6'))::uuid, 'Rojan', (md5('demo-flavor-version-2'))::uuid, true, true, true, 'Timur note remembered the next day.', timestamptz '2026-04-16 15:00:00+05:45'),
  ((md5('demo-consumption-observation-7'))::uuid, 'Mina', (md5('demo-flavor-version-3'))::uuid, true, true, true, 'Family shared the pack and requested more.', timestamptz '2026-04-10 15:00:00+05:45'),
  ((md5('demo-consumption-observation-8'))::uuid, 'Prakash', (md5('demo-flavor-version-3'))::uuid, true, false, true, 'Finished during tea break.', timestamptz '2026-04-11 15:00:00+05:45'),
  ((md5('demo-consumption-observation-9'))::uuid, 'Laxmi', (md5('demo-flavor-version-3'))::uuid, false, true, false, 'Left some product; wanted more tang.', timestamptz '2026-04-12 15:00:00+05:45'),
  ((md5('demo-consumption-observation-10'))::uuid, 'Rita', (md5('demo-flavor-version-4'))::uuid, false, false, false, 'Pack felt less crisp after opening.', timestamptz '2026-04-10 15:00:00+05:45'),
  ((md5('demo-consumption-observation-11'))::uuid, 'Suman', (md5('demo-flavor-version-4'))::uuid, false, true, false, 'Shared but moisture softened chips.', timestamptz '2026-04-11 15:00:00+05:45'),
  ((md5('demo-consumption-observation-12'))::uuid, 'Gita', (md5('demo-flavor-version-4'))::uuid, true, false, true, 'Liked lemon taste; wanted better crunch.', timestamptz '2026-04-12 15:00:00+05:45');

insert into public.packaging_tests (
  id, product_id, test_type, damage_found, seal_quality, moisture_issue,
  shelf_visibility_score, notes, created_at
)
values
  ((md5('demo-packaging-test-1'))::uuid, (md5('demo-product-1'))::uuid, 'pouch_drop', false, 5, false, 5, 'Masala pouch passed kirana handling drop.', timestamptz '2026-04-18 10:00:00+05:45'),
  ((md5('demo-packaging-test-2'))::uuid, (md5('demo-product-1'))::uuid, 'transit_stack', false, 5, false, 5, 'No seal loss after stacked transit.', timestamptz '2026-04-19 10:00:00+05:45'),
  ((md5('demo-packaging-test-3'))::uuid, (md5('demo-product-2'))::uuid, 'shelf_scan', false, 4, false, 4, 'Visible at eye level in Lalitpur modern trade.', timestamptz '2026-04-18 10:30:00+05:45'),
  ((md5('demo-packaging-test-4'))::uuid, (md5('demo-product-2'))::uuid, 'transit_stack', false, 4, false, 4, 'Minor crumpling only.', timestamptz '2026-04-19 10:30:00+05:45'),
  ((md5('demo-packaging-test-5'))::uuid, (md5('demo-product-6'))::uuid, 'humidity_hold', true, 2, true, 3, 'Seal edge softened after humid storage.', timestamptz '2026-04-18 11:00:00+05:45'),
  ((md5('demo-packaging-test-6'))::uuid, (md5('demo-product-6'))::uuid, 'transit_stack', true, 2, true, 3, 'Corner crush and moisture pickup in Pokhara route.', timestamptz '2026-04-19 11:00:00+05:45'),
  ((md5('demo-packaging-test-7'))::uuid, (md5('demo-product-6'))::uuid, 'pouch_drop', true, 3, false, 3, 'Visible crease after drop.', timestamptz '2026-04-20 11:00:00+05:45'),
  ((md5('demo-packaging-test-8'))::uuid, (md5('demo-product-4'))::uuid, 'shelf_scan', false, 4, false, 2, 'Low contrast pack loses visibility beside cheese competitors.', timestamptz '2026-04-21 11:00:00+05:45');

insert into public.reorder_analysis (
  id, retailer_id, product_id, days_to_reorder, reorder_count, payment_delay,
  notes, created_at
)
values
  ((md5('demo-reorder-analysis-1'))::uuid, (md5('demo-retailer-1'))::uuid, (md5('demo-product-1'))::uuid, 9, 4, 0, 'Timur Lift v2 repeat from Kathmandu kirana.', timestamptz '2026-05-01 09:00:00+05:45'),
  ((md5('demo-reorder-analysis-2'))::uuid, (md5('demo-retailer-7'))::uuid, (md5('demo-product-1'))::uuid, 11, 3, 1, 'Strong repeat after school traffic.', timestamptz '2026-05-02 09:00:00+05:45'),
  ((md5('demo-reorder-analysis-3'))::uuid, (md5('demo-retailer-13'))::uuid, (md5('demo-product-1'))::uuid, 10, 3, 0, 'Timur variant keeps moving.', timestamptz '2026-05-03 09:00:00+05:45'),
  ((md5('demo-reorder-analysis-4'))::uuid, (md5('demo-retailer-2'))::uuid, (md5('demo-product-2'))::uuid, 16, 2, 2, 'Steady household repeat.', timestamptz '2026-05-01 09:30:00+05:45'),
  ((md5('demo-reorder-analysis-5'))::uuid, (md5('demo-retailer-14'))::uuid, (md5('demo-product-2'))::uuid, 18, 2, 0, 'Moderate repeat from Lalitpur.', timestamptz '2026-05-02 09:30:00+05:45'),
  ((md5('demo-reorder-analysis-6'))::uuid, (md5('demo-retailer-6'))::uuid, (md5('demo-product-6'))::uuid, 28, 1, 5, 'Reorder slowed after moisture complaint.', timestamptz '2026-05-01 10:00:00+05:45'),
  ((md5('demo-reorder-analysis-7'))::uuid, (md5('demo-retailer-12'))::uuid, (md5('demo-product-6'))::uuid, 31, 1, 7, 'Packaging concern reduced confidence.', timestamptz '2026-05-02 10:00:00+05:45'),
  ((md5('demo-reorder-analysis-8'))::uuid, (md5('demo-retailer-18'))::uuid, (md5('demo-product-6'))::uuid, 29, 1, 4, 'Repeat order delayed pending replacement packs.', timestamptz '2026-05-03 10:00:00+05:45'),
  ((md5('demo-reorder-analysis-9'))::uuid, (md5('demo-retailer-4'))::uuid, (md5('demo-product-4'))::uuid, 21, 2, 1, 'Product liked; lower shelf visibility.', timestamptz '2026-05-04 10:00:00+05:45'),
  ((md5('demo-reorder-analysis-10'))::uuid, (md5('demo-retailer-10'))::uuid, (md5('demo-product-4'))::uuid, 23, 2, 0, 'Repeat exists but slower than masala.', timestamptz '2026-05-05 10:00:00+05:45');


insert into public.operations_feed (
  id, category, title, summary, related_module, priority, tags, created_by, created_at
)
values
  ((md5('demo-operations-feed-1'))::uuid, 'retailer_feedback'::public.operations_feed_category, 'Boudha retailer wants smaller cartons', 'Shelf space is tight, but Masala Crunch repeat pull is strong. Test 12-pack cartons before the next Kathmandu dispatch.', 'retailers', 'high'::public.insight_priority, 'boudha, retailer, carton', 'Founder', timestamptz '2026-05-19 08:00:00+05:45'),
  ((md5('demo-operations-feed-2'))::uuid, 'product_feedback'::public.operations_feed_category, 'Timur Lift remembered by school testers', 'Three testers named the timur finish the next day, supporting continued iteration around the sharper Masala Crunch profile.', 'product-validation', 'high'::public.insight_priority, 'timur, flavor, repeat-intent', 'Product team', timestamptz '2026-05-19 07:35:00+05:45'),
  ((md5('demo-operations-feed-3'))::uuid, 'packaging_issue'::public.operations_feed_category, 'Lemon Chips seal softened on Pokhara route', 'Humidity exposure caused edge softness in two packs. Hold reorder push until replacement packaging is checked.', 'inventory', 'high'::public.insight_priority, 'pokhara, moisture, packaging', 'Ops', timestamptz '2026-05-18 17:30:00+05:45'),
  ((md5('demo-operations-feed-4'))::uuid, 'reorder_signal'::public.operations_feed_category, 'DEMO Retailer 01 reordered Masala Crunch fastest', 'Nine-day reorder cycle confirms strong repeat behavior from Kathmandu kirana traffic.', 'orders', 'medium'::public.insight_priority, 'kathmandu, reorder, masala', 'Ops', timestamptz '2026-05-18 15:20:00+05:45'),
  ((md5('demo-operations-feed-5'))::uuid, 'inventory_issue'::public.operations_feed_category, 'Tomato Twist below safe stock for Lalitpur push', 'Current stock is below threshold while household appeal remains steady. Prioritize replenishment after Masala Crunch.', 'inventory', 'medium'::public.insight_priority, 'lalitpur, stock, tomato', 'Warehouse', timestamptz '2026-05-18 12:10:00+05:45'),
  ((md5('demo-operations-feed-6'))::uuid, 'competitor_signal'::public.operations_feed_category, 'KurKure eye-level placement in Bhaktapur', 'Retailers report competitor visibility is stronger near checkout. Use field visits to test YOG OS shelf placement.', 'competitor-reports', 'medium'::public.insight_priority, 'bhaktapur, competitor, shelf', 'Field team', timestamptz '2026-05-17 16:45:00+05:45'),
  ((md5('demo-operations-feed-7'))::uuid, 'founder_note'::public.operations_feed_category, 'Do not scale Lemon Chips until pack issue clears', 'Flavor has some demand, but the operational risk is packaging. Keep learning local before wider distribution.', 'product-validation', 'high'::public.insight_priority, 'founder, lemon, quality', 'Founder', timestamptz '2026-05-17 09:00:00+05:45'),
  ((md5('demo-operations-feed-8'))::uuid, 'field_observation'::public.operations_feed_category, 'Pokhara canteen students share packs', 'One pack is often shared by two or three students, suggesting trial volume can grow before individual repeat purchases.', 'field-reports', 'low'::public.insight_priority, 'pokhara, canteen, sharing', 'Field team', timestamptz '2026-05-16 14:15:00+05:45'),
  ((md5('demo-operations-feed-9'))::uuid, 'retailer_feedback'::public.operations_feed_category, 'Modern trade wants cleaner cheese pack contrast', 'Cheese Bites loses visibility beside competitor yellow packs. Keep as observation before changing packaging.', 'retailers', 'low'::public.insight_priority, 'cheese, visibility, modern-trade', 'Field team', timestamptz '2026-05-15 11:25:00+05:45'),
  ((md5('demo-operations-feed-10'))::uuid, 'reorder_signal'::public.operations_feed_category, 'Payment delay not blocking top Masala retailer', 'Strong repeat retailer has zero payment delay, making them a good candidate for controlled expansion.', 'orders', 'medium'::public.insight_priority, 'payment, repeat, expansion', 'Ops', timestamptz '2026-05-14 10:10:00+05:45');

commit;
