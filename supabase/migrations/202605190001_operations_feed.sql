create type public.operations_feed_category as enum (
  'retailer_feedback',
  'product_feedback',
  'packaging_issue',
  'reorder_signal',
  'inventory_issue',
  'competitor_signal',
  'founder_note',
  'field_observation'
);

create table public.operations_feed (
  id uuid primary key default gen_random_uuid(),
  category public.operations_feed_category not null,
  title text not null,
  summary text not null,
  related_module text not null,
  priority public.insight_priority not null default 'medium',
  tags text not null default '',
  created_by text not null,
  created_at timestamptz not null default now()
);

create index operations_feed_category_idx on public.operations_feed (category);
create index operations_feed_priority_idx on public.operations_feed (priority);
create index operations_feed_created_at_idx on public.operations_feed (created_at desc);
create index operations_feed_tags_idx on public.operations_feed (tags);

alter table public.operations_feed enable row level security;

create policy "authenticated users can manage operations feed"
on public.operations_feed for all to authenticated using (true) with check (true);
