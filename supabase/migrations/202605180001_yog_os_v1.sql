create extension if not exists pgcrypto;

create type public.product_status as enum ('active', 'inactive');
create type public.retailer_status as enum ('active', 'inactive', 'blocked');
create type public.shop_type as enum ('kirana', 'wholesaler', 'modern_trade', 'canteen', 'other');
create type public.payment_status as enum ('unpaid', 'partial', 'paid');
create type public.delivery_status as enum ('pending', 'confirmed', 'delivered', 'cancelled');
create type public.inventory_change_type as enum ('sale', 'restock', 'adjustment', 'return', 'damage');
create type public.content_status as enum ('idea', 'drafted', 'approved', 'posted');
create type public.insight_priority as enum ('low', 'medium', 'high');
create type public.inventory_movement_type as enum ('production', 'dispatch', 'return', 'damage', 'adjustment');
create type public.shelf_visibility as enum ('eye_level', 'mid_shelf', 'low_shelf', 'not_visible');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'member',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  sku text not null unique,
  name text not null,
  flavor text not null,
  pack_size text not null,
  mrp numeric(12, 2) not null check (mrp >= 0),
  cost_price numeric(12, 2) not null check (cost_price >= 0),
  selling_price numeric(12, 2) not null check (selling_price >= 0),
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  low_stock_threshold integer not null default 0 check (low_stock_threshold >= 0),
  status public.product_status not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.retailers (
  id uuid primary key default gen_random_uuid(),
  shop_name text not null,
  owner_name text not null,
  phone text not null,
  location text not null,
  shop_type public.shop_type not null default 'kirana',
  notes text,
  status public.retailer_status not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  retailer_id uuid not null references public.retailers (id),
  order_date date not null default current_date,
  payment_status public.payment_status not null default 'unpaid',
  delivery_status public.delivery_status not null default 'pending',
  total_amount numeric(12, 2) not null default 0 check (total_amount >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid not null references public.products (id),
  quantity integer not null check (quantity > 0),
  unit_price numeric(12, 2) not null check (unit_price >= 0),
  line_total numeric(12, 2) not null check (line_total >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.inventory_logs (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id),
  change_type public.inventory_change_type not null,
  quantity_change integer not null,
  previous_quantity integer not null check (previous_quantity >= 0),
  new_quantity integer not null check (new_quantity >= 0),
  reference_type text,
  reference_id uuid,
  notes text,
  created_at timestamptz not null default now()
);

create table public.product_tests (
  id uuid primary key default gen_random_uuid(),
  tester_name text not null,
  age_group text not null,
  product_id uuid not null references public.products (id),
  version_name text not null,
  taste_score integer not null check (taste_score between 1 and 5),
  crunch_score integer not null check (crunch_score between 1 and 5),
  spice_score integer not null check (spice_score between 1 and 5),
  would_buy_again boolean not null,
  comments text,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.field_reports (
  id uuid primary key default gen_random_uuid(),
  retailer_id uuid not null references public.retailers (id),
  visit_date date not null default current_date,
  competitor_products_seen text,
  retailer_feedback text,
  shelf_placement text,
  next_follow_up_date date,
  notes text,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.content_ideas (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  platform text not null,
  content_type text not null,
  hook text,
  caption text,
  status public.content_status not null default 'idea',
  scheduled_date date,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  archived_at timestamptz
);

create table public.ai_insights (
  id uuid primary key default gen_random_uuid(),
  insight_type text not null,
  title text not null,
  summary text not null,
  recommendation text,
  priority public.insight_priority not null default 'medium',
  source_module text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  archived_at timestamptz
);

create table public.batches (
  id uuid primary key default gen_random_uuid(),
  batch_code text not null unique,
  product_id uuid not null references public.products (id),
  production_date date not null,
  expiry_date date not null,
  quantity_produced integer not null check (quantity_produced >= 0),
  quantity_remaining integer not null check (quantity_remaining >= 0),
  production_cost numeric(12, 2) not null check (production_cost >= 0),
  created_at timestamptz not null default now()
);

create table public.inventory_movements (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id),
  batch_id uuid not null references public.batches (id),
  movement_type public.inventory_movement_type not null,
  quantity integer not null check (quantity > 0),
  source text not null,
  destination text not null,
  notes text,
  created_at timestamptz not null default now()
);

create table public.competitor_reports (
  id uuid primary key default gen_random_uuid(),
  retailer_id uuid not null references public.retailers (id),
  competitor_brand text not null,
  product_name text not null,
  price numeric(12, 2) not null check (price >= 0),
  shelf_visibility public.shelf_visibility not null,
  retailer_feedback text,
  notes text,
  created_at timestamptz not null default now()
);

create table public.flavor_versions (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id),
  version_name text not null,
  spice_level integer not null check (spice_level between 1 and 5),
  crunch_level integer not null check (crunch_level between 1 and 5),
  salt_level integer not null check (salt_level between 1 and 5),
  timur_intensity integer not null check (timur_intensity between 0 and 5),
  notes text,
  created_at timestamptz not null default now()
);

create table public.consumption_observations (
  id uuid primary key default gen_random_uuid(),
  tester_name text not null,
  flavor_version_id uuid not null references public.flavor_versions (id),
  finished_pack boolean not null,
  shared_with_others boolean not null,
  asked_to_buy_again boolean not null,
  reaction_notes text,
  created_at timestamptz not null default now()
);

create table public.packaging_tests (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id),
  test_type text not null,
  damage_found boolean not null,
  seal_quality integer not null check (seal_quality between 1 and 5),
  moisture_issue boolean not null,
  shelf_visibility_score integer not null check (shelf_visibility_score between 1 and 5),
  notes text,
  created_at timestamptz not null default now()
);

create table public.reorder_analysis (
  id uuid primary key default gen_random_uuid(),
  retailer_id uuid not null references public.retailers (id),
  product_id uuid not null references public.products (id),
  days_to_reorder integer not null check (days_to_reorder >= 0),
  reorder_count integer not null check (reorder_count >= 0),
  payment_delay integer not null check (payment_delay >= 0),
  notes text,
  created_at timestamptz not null default now()
);

create index orders_retailer_id_idx on public.orders (retailer_id);
create index orders_delivery_status_idx on public.orders (delivery_status);
create index order_items_order_id_idx on public.order_items (order_id);
create index inventory_logs_product_id_idx on public.inventory_logs (product_id);
create index products_status_idx on public.products (status);
create index retailers_status_idx on public.retailers (status);
create index product_tests_product_id_idx on public.product_tests (product_id);
create index product_tests_archived_at_idx on public.product_tests (archived_at);
create index product_tests_created_at_idx on public.product_tests (created_at desc);
create index field_reports_retailer_id_idx on public.field_reports (retailer_id);
create index field_reports_archived_at_idx on public.field_reports (archived_at);
create index field_reports_visit_date_idx on public.field_reports (visit_date desc);
create index field_reports_next_follow_up_date_idx on public.field_reports (next_follow_up_date);
create index content_ideas_status_idx on public.content_ideas (status);
create index content_ideas_archived_at_idx on public.content_ideas (archived_at);
create index content_ideas_scheduled_date_idx on public.content_ideas (scheduled_date);
create index ai_insights_priority_idx on public.ai_insights (priority);
create index ai_insights_archived_at_idx on public.ai_insights (archived_at);
create index batches_product_id_idx on public.batches (product_id);
create index inventory_movements_product_id_idx on public.inventory_movements (product_id);
create index inventory_movements_batch_id_idx on public.inventory_movements (batch_id);
create index competitor_reports_retailer_id_idx on public.competitor_reports (retailer_id);
create index flavor_versions_product_id_idx on public.flavor_versions (product_id);
create index consumption_observations_flavor_version_id_idx on public.consumption_observations (flavor_version_id);
create index packaging_tests_product_id_idx on public.packaging_tests (product_id);
create index reorder_analysis_retailer_id_idx on public.reorder_analysis (retailer_id);
create index reorder_analysis_product_id_idx on public.reorder_analysis (product_id);

create view public.low_stock_products
with (security_invoker = true) as
select
  id,
  sku,
  name,
  flavor,
  pack_size,
  stock_quantity,
  low_stock_threshold,
  status,
  created_at,
  updated_at
from public.products
where stock_quantity <= low_stock_threshold;

create view public.dashboard_summary
with (security_invoker = true) as
select
  (select count(*) from public.orders where delivery_status in ('pending', 'confirmed')) as open_orders,
  (select count(*) from public.orders where payment_status in ('unpaid', 'partial') and delivery_status <> 'cancelled') as delayed_payment_count,
  (select count(*) from public.low_stock_products) as low_stock_count,
  (select count(*) from public.retailers where status = 'inactive') as inactive_retailer_count;

create view public.product_test_summary
with (security_invoker = true) as
select
  avg(taste_score) as average_taste_score,
  avg(crunch_score) as average_crunch_score,
  coalesce(
    100.0 * count(*) filter (where would_buy_again) / nullif(count(*), 0),
    0
  ) as would_buy_again_percentage
from public.product_tests
where archived_at is null;

create view public.latest_field_insight
with (security_invoker = true) as
select
  id,
  retailer_id,
  visit_date,
  competitor_products_seen,
  retailer_feedback,
  shelf_placement,
  next_follow_up_date,
  notes,
  created_at,
  updated_at
from public.field_reports
where archived_at is null
order by visit_date desc, created_at desc
limit 1;

create view public.operations_intelligence_summary
with (security_invoker = true) as
with retailer_orders as (
  select
    retailer_id,
    order_date,
    lag(order_date) over (partition by retailer_id order by order_date) as previous_order_date
  from public.orders
  where delivery_status <> 'cancelled'
),
repeat_retailers as (
  select retailer_id
  from public.orders
  where delivery_status <> 'cancelled'
  group by retailer_id
  having count(*) > 1
),
top_sku as (
  select p.sku
  from public.order_items oi
  join public.orders o on o.id = oi.order_id
  join public.products p on p.id = oi.product_id
  where o.delivery_status <> 'cancelled'
  group by p.sku
  order by sum(oi.quantity) desc, p.sku
  limit 1
)
select
  coalesce(avg(order_date - previous_order_date), 0)::numeric as average_reorder_cycle_days,
  coalesce(
    100.0 * (select count(*) from repeat_retailers) / nullif((select count(*) from public.retailers), 0),
    0
  ) as repeat_retailer_percentage,
  (select sku from top_sku) as top_moving_sku
from retailer_orders
where previous_order_date is not null;

create view public.inactive_retailers
with (security_invoker = true) as
select id, shop_name, status
from public.retailers
where status = 'inactive';

create view public.flavor_performance_summary
with (security_invoker = true) as
with product_test_scores as (
  select
    product_id,
    version_name,
    avg(taste_score) as average_taste_score,
    avg(crunch_score) as average_crunch_score
  from public.product_tests
  where archived_at is null
  group by product_id, version_name
),
observation_signals as (
  select
    flavor_version_id,
    coalesce(
      100.0 * count(*) filter (where asked_to_buy_again) / nullif(count(*), 0),
      0
    ) as repeat_intent_percentage,
    coalesce(
      100.0 * count(*) filter (where finished_pack) / nullif(count(*), 0),
      0
    ) as finished_pack_percentage,
    count(*) filter (
      where reaction_notes ilike any (array['%complaint%', '%too salty%', '%too spicy%', '%stale%', '%negative%'])
    ) as complaint_count
  from public.consumption_observations
  group by flavor_version_id
)
select
  fv.id as flavor_version_id,
  fv.product_id,
  p.name as product_name,
  p.sku as product_sku,
  fv.version_name,
  pts.average_taste_score,
  pts.average_crunch_score,
  coalesce(os.repeat_intent_percentage, 0) as repeat_intent_percentage,
  coalesce(os.finished_pack_percentage, 0) as finished_pack_percentage,
  coalesce(os.complaint_count, 0) as complaint_count
from public.flavor_versions fv
join public.products p on p.id = fv.product_id
left join product_test_scores pts
  on pts.product_id = fv.product_id
 and pts.version_name = fv.version_name
left join observation_signals os on os.flavor_version_id = fv.id;

create view public.packaging_issue_summary
with (security_invoker = true) as
select
  p.id as product_id,
  p.name as product_name,
  p.sku as product_sku,
  count(pt.id) filter (where pt.damage_found or pt.moisture_issue) as issue_count,
  count(pt.id) filter (where pt.moisture_issue) as moisture_issue_count,
  count(pt.id) filter (where pt.damage_found) as damage_count,
  avg(pt.shelf_visibility_score) as average_shelf_visibility_score,
  (
    select latest.notes
    from public.packaging_tests latest
    where latest.product_id = p.id
      and (latest.damage_found or latest.moisture_issue)
    order by latest.created_at desc, latest.id desc
    limit 1
  ) as latest_issue_note
from public.products p
left join public.packaging_tests pt on pt.product_id = p.id
group by p.id, p.name, p.sku;

create view public.reorder_behavior_summary
with (security_invoker = true) as
select
  ra.retailer_id,
  r.shop_name as retailer_name,
  ra.product_id,
  p.name as product_name,
  p.sku as product_sku,
  avg(ra.days_to_reorder) as average_days_to_reorder,
  sum(ra.reorder_count) as reorder_count,
  avg(ra.payment_delay) as average_payment_delay
from public.reorder_analysis ra
join public.retailers r on r.id = ra.retailer_id
join public.products p on p.id = ra.product_id
group by ra.retailer_id, r.shop_name, ra.product_id, p.name, p.sku;

create view public.validation_dashboard_summary
with (security_invoker = true) as
select
  (
    select fps.version_name
    from public.flavor_performance_summary fps
    order by fps.repeat_intent_percentage desc, fps.average_taste_score desc nulls last, fps.version_name
    limit 1
  ) as best_performing_flavor,
  (
    select rbs.product_name
    from public.reorder_behavior_summary rbs
    order by rbs.average_days_to_reorder asc, rbs.reorder_count desc, rbs.product_name
    limit 1
  ) as fastest_reorder_product,
  coalesce((select sum(pis.issue_count) from public.packaging_issue_summary pis), 0) as packaging_issue_count,
  (
    select rbs.retailer_name
    from public.reorder_behavior_summary rbs
    order by rbs.reorder_count desc, rbs.average_days_to_reorder asc, rbs.retailer_name
    limit 1
  ) as strongest_repeat_retailer;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.protect_profile_role()
returns trigger
language plpgsql
as $$
begin
  if new.role is distinct from old.role then
    raise exception 'profile role cannot be changed through ordinary profile updates';
  end if;

  return new;
end;
$$;

create or replace function public.protect_product_stock_quantity()
returns trigger
language plpgsql
as $$
begin
  if new.stock_quantity is distinct from old.stock_quantity
    and current_setting('app.allow_stock_update', true) is distinct from 'on' then
    raise exception 'stock_quantity may only change through transactional inventory functions';
  end if;

  return new;
end;
$$;

create or replace function public.prevent_product_deletion()
returns trigger
language plpgsql
as $$
begin
  raise exception 'products cannot be deleted; use status to preserve history';
end;
$$;

create or replace function public.prevent_retailer_deletion()
returns trigger
language plpgsql
as $$
begin
  raise exception 'retailers cannot be deleted; use status to preserve history';
end;
$$;

create or replace function public.prevent_product_test_deletion()
returns trigger
language plpgsql
as $$
begin
  raise exception 'product_tests cannot be deleted; archive rows to preserve history';
end;
$$;

create or replace function public.prevent_field_report_deletion()
returns trigger
language plpgsql
as $$
begin
  raise exception 'field_reports cannot be deleted; archive rows to preserve history';
end;
$$;

create or replace function public.prevent_content_idea_deletion()
returns trigger language plpgsql as $$
begin
  raise exception 'content_ideas cannot be deleted; archive rows to preserve history';
end;
$$;

create or replace function public.prevent_ai_insight_deletion()
returns trigger language plpgsql as $$
begin
  raise exception 'ai_insights cannot be deleted; archive rows to preserve history';
end;
$$;

create or replace function public.enforce_order_immutability()
returns trigger
language plpgsql
as $$
begin
  if tg_op = 'DELETE' then
    raise exception 'orders are immutable and cannot be deleted';
  end if;

  if current_setting('app.order_mutation_context', true) is distinct from 'cancel_order'
    or old.delivery_status = 'cancelled'
    or new.delivery_status <> 'cancelled'
    or new.id is distinct from old.id
    or new.retailer_id is distinct from old.retailer_id
    or new.order_date is distinct from old.order_date
    or new.payment_status is distinct from old.payment_status
    or new.total_amount is distinct from old.total_amount
    or new.created_at is distinct from old.created_at then
    raise exception 'orders are immutable except cancellation through cancel_order';
  end if;

  return new;
end;
$$;

create or replace function public.enforce_order_item_immutability()
returns trigger
language plpgsql
as $$
begin
  raise exception 'order_items are immutable after creation';
end;
$$;

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create trigger profiles_protect_role
before update on public.profiles
for each row execute function public.protect_profile_role();

create trigger products_set_updated_at
before update on public.products
for each row execute function public.set_updated_at();

create trigger products_protect_stock_quantity
before update on public.products
for each row execute function public.protect_product_stock_quantity();

create trigger products_prevent_deletion
before delete on public.products
for each row execute function public.prevent_product_deletion();

create trigger retailers_set_updated_at
before update on public.retailers
for each row execute function public.set_updated_at();

create trigger retailers_prevent_deletion
before delete on public.retailers
for each row execute function public.prevent_retailer_deletion();

create trigger product_tests_set_updated_at
before update on public.product_tests
for each row execute function public.set_updated_at();

create trigger product_tests_prevent_deletion
before delete on public.product_tests
for each row execute function public.prevent_product_test_deletion();

create trigger field_reports_set_updated_at
before update on public.field_reports
for each row execute function public.set_updated_at();

create trigger field_reports_prevent_deletion
before delete on public.field_reports
for each row execute function public.prevent_field_report_deletion();

create trigger content_ideas_set_updated_at before update on public.content_ideas
for each row execute function public.set_updated_at();
create trigger content_ideas_prevent_deletion before delete on public.content_ideas
for each row execute function public.prevent_content_idea_deletion();

create trigger ai_insights_set_updated_at before update on public.ai_insights
for each row execute function public.set_updated_at();
create trigger ai_insights_prevent_deletion before delete on public.ai_insights
for each row execute function public.prevent_ai_insight_deletion();

create trigger orders_enforce_immutability
before update or delete on public.orders
for each row execute function public.enforce_order_immutability();

create trigger orders_set_updated_at
before update on public.orders
for each row execute function public.set_updated_at();

create trigger order_items_enforce_immutability
before update or delete on public.order_items
for each row execute function public.enforce_order_item_immutability();

create trigger order_items_set_updated_at
before update on public.order_items
for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.retailers enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.inventory_logs enable row level security;
alter table public.product_tests enable row level security;
alter table public.field_reports enable row level security;
alter table public.content_ideas enable row level security;
alter table public.ai_insights enable row level security;
alter table public.batches enable row level security;
alter table public.inventory_movements enable row level security;
alter table public.competitor_reports enable row level security;
alter table public.flavor_versions enable row level security;
alter table public.consumption_observations enable row level security;
alter table public.packaging_tests enable row level security;
alter table public.reorder_analysis enable row level security;

create policy "authenticated users can read own profile"
on public.profiles
for select
to authenticated
using ((select auth.uid()) = id);

create policy "authenticated users can create own member profile"
on public.profiles
for insert
to authenticated
with check (
  (select auth.uid()) = id
  and role = 'member'
);

create policy "authenticated users can update own profile"
on public.profiles
for update
to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

create policy "authenticated users can read products"
on public.products
for select
to authenticated
using (true);

create policy "authenticated users can create zero-stock products"
on public.products
for insert
to authenticated
with check (stock_quantity = 0);

create policy "authenticated users can update products"
on public.products
for update
to authenticated
using (true)
with check (true);

create policy "authenticated users can manage retailers"
on public.retailers
for all
to authenticated
using (true)
with check (true);

create policy "authenticated users can read orders"
on public.orders
for select
to authenticated
using (true);

create policy "authenticated users can read order items"
on public.order_items
for select
to authenticated
using (true);

create policy "authenticated users can read inventory logs"
on public.inventory_logs
for select
to authenticated
using (true);

create policy "authenticated users can manage product tests"
on public.product_tests
for all
to authenticated
using (true)
with check (true);

create policy "authenticated users can manage field reports"
on public.field_reports
for all
to authenticated
using (true)
with check (true);

create policy "authenticated users can manage content ideas"
on public.content_ideas for all to authenticated using (true) with check (true);

create policy "authenticated users can manage ai insights"
on public.ai_insights for all to authenticated using (true) with check (true);

create policy "authenticated users can manage batches"
on public.batches for all to authenticated using (true) with check (true);

create policy "authenticated users can manage inventory movements"
on public.inventory_movements for all to authenticated using (true) with check (true);

create policy "authenticated users can manage competitor reports"
on public.competitor_reports for all to authenticated using (true) with check (true);

create policy "authenticated users can manage flavor versions"
on public.flavor_versions for all to authenticated using (true) with check (true);

create policy "authenticated users can manage consumption observations"
on public.consumption_observations for all to authenticated using (true) with check (true);

create policy "authenticated users can manage packaging tests"
on public.packaging_tests for all to authenticated using (true) with check (true);

create policy "authenticated users can manage reorder analysis"
on public.reorder_analysis for all to authenticated using (true) with check (true);

create or replace function public.create_product_with_opening_stock(
  p_sku text,
  p_name text,
  p_flavor text,
  p_pack_size text,
  p_mrp numeric,
  p_cost_price numeric,
  p_selling_price numeric,
  p_opening_stock integer default 0,
  p_low_stock_threshold integer default 0,
  p_status public.product_status default 'active'
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_product_id uuid;
begin
  if p_opening_stock < 0 then
    raise exception 'opening stock cannot be negative';
  end if;

  insert into public.products (
    sku,
    name,
    flavor,
    pack_size,
    mrp,
    cost_price,
    selling_price,
    stock_quantity,
    low_stock_threshold,
    status
  )
  values (
    p_sku,
    p_name,
    p_flavor,
    p_pack_size,
    p_mrp,
    p_cost_price,
    p_selling_price,
    0,
    p_low_stock_threshold,
    p_status
  )
  returning id into v_product_id;

  if p_opening_stock > 0 then
    perform set_config('app.allow_stock_update', 'on', true);

    update public.products
    set stock_quantity = p_opening_stock
    where id = v_product_id;

    insert into public.inventory_logs (
      product_id,
      change_type,
      quantity_change,
      previous_quantity,
      new_quantity,
      reference_type,
      reference_id,
      notes
    )
    values (
      v_product_id,
      'restock',
      p_opening_stock,
      0,
      p_opening_stock,
      'product_opening_stock',
      v_product_id,
      'Opening stock recorded at product creation'
    );
  end if;

  return v_product_id;
end;
$$;

create or replace function public.create_order_with_items(
  p_retailer_id uuid,
  p_items jsonb,
  p_order_date date default current_date,
  p_payment_status public.payment_status default 'unpaid',
  p_delivery_status public.delivery_status default 'pending'
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order_id uuid;
  v_total_amount numeric(12, 2);
  v_item record;
  v_product public.products%rowtype;
begin
  if p_items is null
    or jsonb_typeof(p_items) <> 'array'
    or jsonb_array_length(p_items) = 0 then
    raise exception 'order must contain at least one item';
  end if;

  if not exists (
    select 1
    from public.retailers
    where id = p_retailer_id
      and status <> 'blocked'
  ) then
    raise exception 'retailer is blocked or does not exist';
  end if;

  if p_delivery_status = 'cancelled' then
    raise exception 'orders cannot be created with cancelled delivery status';
  end if;

  if exists (
    select 1
    from jsonb_to_recordset(p_items) as item(product_id uuid, quantity integer, unit_price numeric)
    group by item.product_id
    having count(*) > 1
  ) then
    raise exception 'duplicate products are not allowed in one order';
  end if;

  if exists (
    select 1
    from jsonb_to_recordset(p_items) as item(product_id uuid, quantity integer, unit_price numeric)
    where item.product_id is null
      or item.quantity is null
      or item.quantity <= 0
      or item.unit_price is null
      or item.unit_price < 0
  ) then
    raise exception 'order items must include product_id, positive quantity, and non-negative unit_price';
  end if;

  select coalesce(sum(item.quantity * item.unit_price), 0)
  into v_total_amount
  from jsonb_to_recordset(p_items) as item(product_id uuid, quantity integer, unit_price numeric);

  insert into public.orders (
    retailer_id,
    order_date,
    payment_status,
    delivery_status,
    total_amount
  )
  values (
    p_retailer_id,
    p_order_date,
    p_payment_status,
    p_delivery_status,
    v_total_amount
  )
  returning id into v_order_id;

  for v_item in
    select item.product_id, item.quantity, item.unit_price
    from jsonb_to_recordset(p_items) as item(product_id uuid, quantity integer, unit_price numeric)
    order by item.product_id
  loop
    select *
    into v_product
    from public.products
    where id = v_item.product_id
    for update;

    if not found then
      raise exception 'product % does not exist', v_item.product_id;
    end if;

    if v_product.status <> 'active' then
      raise exception 'inactive product % cannot be ordered', v_item.product_id;
    end if;

    if v_product.stock_quantity < v_item.quantity then
      raise exception 'insufficient stock for product %', v_item.product_id;
    end if;

    insert into public.order_items (
      order_id,
      product_id,
      quantity,
      unit_price,
      line_total
    )
    values (
      v_order_id,
      v_item.product_id,
      v_item.quantity,
      v_item.unit_price,
      v_item.quantity * v_item.unit_price
    );

    perform set_config('app.allow_stock_update', 'on', true);

    update public.products
    set stock_quantity = stock_quantity - v_item.quantity
    where id = v_item.product_id;

    insert into public.inventory_logs (
      product_id,
      change_type,
      quantity_change,
      previous_quantity,
      new_quantity,
      reference_type,
      reference_id,
      notes
    )
    values (
      v_item.product_id,
      'sale',
      -v_item.quantity,
      v_product.stock_quantity,
      v_product.stock_quantity - v_item.quantity,
      'order',
      v_order_id,
      'Stock deducted for order creation'
    );
  end loop;

  return v_order_id;
end;
$$;

create or replace function public.cancel_order(p_order_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders%rowtype;
  v_item record;
  v_previous_quantity integer;
begin
  select *
  into v_order
  from public.orders
  where id = p_order_id
  for update;

  if not found then
    raise exception 'order % does not exist', p_order_id;
  end if;

  if v_order.delivery_status = 'cancelled' then
    return false;
  end if;

  perform set_config('app.order_mutation_context', 'cancel_order', true);

  update public.orders
  set delivery_status = 'cancelled'
  where id = p_order_id;

  for v_item in
    select product_id, quantity
    from public.order_items
    where order_id = p_order_id
    order by product_id
  loop
    select stock_quantity
    into v_previous_quantity
    from public.products
    where id = v_item.product_id
    for update;

    perform set_config('app.allow_stock_update', 'on', true);

    update public.products
    set stock_quantity = stock_quantity + v_item.quantity
    where id = v_item.product_id;

    insert into public.inventory_logs (
      product_id,
      change_type,
      quantity_change,
      previous_quantity,
      new_quantity,
      reference_type,
      reference_id,
      notes
    )
    values (
      v_item.product_id,
      'return',
      v_item.quantity,
      v_previous_quantity,
      v_previous_quantity + v_item.quantity,
      'order_cancellation',
      p_order_id,
      'Stock restored for order cancellation'
    );
  end loop;

  return true;
end;
$$;

revoke execute on function public.create_product_with_opening_stock(
  text,
  text,
  text,
  text,
  numeric,
  numeric,
  numeric,
  integer,
  integer,
  public.product_status
) from public;

grant execute on function public.create_product_with_opening_stock(
  text,
  text,
  text,
  text,
  numeric,
  numeric,
  numeric,
  integer,
  integer,
  public.product_status
) to authenticated;

revoke execute on function public.create_order_with_items(
  uuid,
  jsonb,
  date,
  public.payment_status,
  public.delivery_status
) from public;

grant execute on function public.create_order_with_items(
  uuid,
  jsonb,
  date,
  public.payment_status,
  public.delivery_status
) to authenticated;

revoke execute on function public.cancel_order(uuid) from public;

grant execute on function public.cancel_order(uuid) to authenticated;
