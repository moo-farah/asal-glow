-- Asal Glow shop schema: products, orders, order_items, fulfillment gate

create schema if not exists private;

create table private.fulfillment (
  id boolean primary key default true,
  secret text not null,
  constraint fulfillment_one_row check (id)
);

create or replace function private.fulfillment_authorized()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from private.fulfillment
    where secret = coalesce(
      nullif(current_setting('request.headers', true), '')::json
        ->> 'x-fulfillment-secret',
      ''
    )
  );
$$;

revoke all on function private.fulfillment_authorized() from public;
grant usage on schema private to anon, authenticated;
grant execute on function private.fulfillment_authorized() to anon, authenticated;

insert into private.fulfillment (id, secret)
values (true, 'replace-with-fulfillment-secret')
on conflict (id) do update set secret = excluded.secret;

create table public.products (
  id bigint generated always as identity primary key,
  name text not null,
  slug text not null,
  description text,
  price numeric(10, 2) not null,
  image_url text,
  step text not null,
  is_published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  constraint products_name_key unique (name),
  constraint products_slug_key unique (slug),
  constraint products_price_positive check (price > 0),
  constraint products_step_known check (step in ('cleanse', 'treat', 'moisturize')),
  constraint products_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  constraint products_image_url_https check (
    image_url is null or image_url like 'https://%'
  )
);

create index products_published_sort_idx
  on public.products (sort_order)
  where is_published;

create table public.orders (
  id bigint generated always as identity primary key,
  stripe_checkout_session_id text not null,
  stripe_payment_intent_id text,
  user_id uuid references auth.users (id) on delete set null,
  amount_total integer,
  currency text not null default 'usd',
  payment_status text not null,
  customer_email text,
  customer_name text,
  shipping_name text,
  shipping_line1 text,
  shipping_line2 text,
  shipping_city text,
  shipping_state text,
  shipping_postal_code text,
  shipping_country text,
  fulfilled_at timestamptz,
  created_at timestamptz not null default now(),
  constraint orders_session_key unique (stripe_checkout_session_id),
  constraint orders_currency_code check (currency ~ '^[a-z]{3}$'),
  constraint orders_amount_nonnegative check (amount_total is null or amount_total >= 0),
  constraint orders_payment_status_known check (
    payment_status in ('paid', 'unpaid', 'no_payment_required', 'failed')
  )
);

create unique index orders_payment_intent_key
  on public.orders (stripe_payment_intent_id)
  where stripe_payment_intent_id is not null;

create index orders_user_id_idx on public.orders (user_id);

create table public.order_items (
  id bigint generated always as identity primary key,
  order_id bigint not null references public.orders (id) on delete cascade,
  product_id bigint references public.products (id) on delete set null,
  quantity integer not null,
  unit_amount integer not null,
  product_name text not null,
  constraint order_items_line_key unique (order_id, product_name),
  constraint order_items_quantity_positive check (quantity > 0),
  constraint order_items_unit_amount_nonnegative check (unit_amount >= 0)
);

create index order_items_product_id_idx on public.order_items (product_id);

alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

create policy products_public_read on public.products
  for select to anon, authenticated
  using (is_published);

create policy orders_fulfillment_insert on public.orders
  for insert to anon, authenticated
  with check (private.fulfillment_authorized());

create policy orders_fulfillment_update on public.orders
  for update to anon, authenticated
  using (private.fulfillment_authorized())
  with check (private.fulfillment_authorized());

create policy orders_fulfillment_select on public.orders
  for select to anon, authenticated
  using (private.fulfillment_authorized());

create policy orders_owner_read on public.orders
  for select to authenticated
  using (user_id = (select auth.uid()));

create policy order_items_fulfillment_insert on public.order_items
  for insert to anon, authenticated
  with check (private.fulfillment_authorized());

create policy order_items_fulfillment_update on public.order_items
  for update to anon, authenticated
  using (private.fulfillment_authorized())
  with check (private.fulfillment_authorized());

create policy order_items_fulfillment_select on public.order_items
  for select to anon, authenticated
  using (private.fulfillment_authorized());

grant select on public.products to anon, authenticated;
grant select, insert, update on public.orders to anon, authenticated;
grant select, insert, update on public.order_items to anon, authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;