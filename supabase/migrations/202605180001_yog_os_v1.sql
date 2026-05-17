create extension if not exists pgcrypto;

create type public.product_status as enum ('active', 'inactive');
create type public.retailer_status as enum ('active', 'inactive', 'blocked');
create type public.shop_type as enum ('kirana', 'wholesaler', 'modern_trade', 'canteen', 'other');
create type public.payment_status as enum ('unpaid', 'partial', 'paid');
create type public.delivery_status as enum ('pending', 'confirmed', 'delivered', 'cancelled');
create type public.inventory_change_type as enum ('sale', 'restock', 'adjustment', 'return', 'damage');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  sku text not null unique,
  name text not null,
  flavor text not null,
  pack_size text not null,
  mrp numeric(12, 2) not null,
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

create index orders_retailer_id_idx on public.orders (retailer_id);
create index orders_delivery_status_idx on public.orders (delivery_status);
create index order_items_order_id_idx on public.order_items (order_id);
create index inventory_logs_product_id_idx on public.inventory_logs (product_id);
create index products_status_idx on public.products (status);
create index retailers_status_idx on public.retailers (status);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create trigger products_set_updated_at
before update on public.products
for each row execute function public.set_updated_at();

create trigger retailers_set_updated_at
before update on public.retailers
for each row execute function public.set_updated_at();

create trigger orders_set_updated_at
before update on public.orders
for each row execute function public.set_updated_at();

create trigger order_items_set_updated_at
before update on public.order_items
for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.retailers enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.inventory_logs enable row level security;

create policy "authenticated users can manage profiles"
on public.profiles
for all
to authenticated
using (true)
with check (true);

create policy "authenticated users can manage products"
on public.products
for all
to authenticated
using (true)
with check (true);

create policy "authenticated users can manage retailers"
on public.retailers
for all
to authenticated
using (true)
with check (true);

create policy "authenticated users can manage orders"
on public.orders
for all
to authenticated
using (true)
with check (true);

create policy "authenticated users can manage order items"
on public.order_items
for all
to authenticated
using (true)
with check (true);

create policy "authenticated users can read inventory logs"
on public.inventory_logs
for select
to authenticated
using (true);

create policy "authenticated users can append inventory logs"
on public.inventory_logs
for insert
to authenticated
with check (true);

create or replace function public.create_order_with_items(
  p_retailer_id uuid,
  p_items jsonb,
  p_order_date date default current_date,
  p_payment_status public.payment_status default 'unpaid',
  p_delivery_status public.delivery_status default 'pending'
)
returns uuid
language plpgsql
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

  update public.orders
  set delivery_status = 'cancelled'
  where id = p_order_id;

  for v_item in
    select product_id, quantity
    from public.order_items
    where order_id = p_order_id
  loop
    select stock_quantity
    into v_previous_quantity
    from public.products
    where id = v_item.product_id
    for update;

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

grant execute on function public.create_order_with_items(
  uuid,
  jsonb,
  date,
  public.payment_status,
  public.delivery_status
) to authenticated;

grant execute on function public.cancel_order(uuid) to authenticated;
