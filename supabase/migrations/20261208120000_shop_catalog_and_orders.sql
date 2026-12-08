-- Catalog and guest orders for the Asal Glow storefront.
-- The earlier products migration is already recorded, and the table is gone,
-- so this migration creates the shop schema from scratch.

create table public.products (
  id bigint generated always as identity primary key,
  slug text not null,
  name text not null,
  description text,
  price numeric(10, 2) not null,
  size_label text not null,
  category text not null,
  how_to_use text[] not null,
  image_url text,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  constraint products_slug_unique unique (slug),
  constraint products_price_nonnegative check (price >= 0),
  constraint products_category_known check (
    category in ('cleanse', 'treat', 'moisturize', 'mask')
  ),
  constraint products_how_to_use_three check (cardinality(how_to_use) = 3)
);

create index products_published_id_idx
  on public.products (id)
  where published;

alter table public.products enable row level security;

create policy products_public_read
  on public.products
  for select
  to anon, authenticated
  using (published);

revoke all on table public.products from public, anon, authenticated;
grant select on table public.products to anon, authenticated;
grant select, insert, update, delete on table public.products to service_role;

create table public.orders (
  id bigint generated always as identity primary key,
  stripe_checkout_session_id text not null,
  stripe_payment_intent_id text,
  amount_total integer,
  currency text not null,
  payment_status text not null,
  customer_email text,
  fulfilled_at timestamptz,
  created_at timestamptz not null default now(),
  constraint orders_session_unique unique (stripe_checkout_session_id),
  constraint orders_payment_status_known check (
    payment_status in ('paid', 'unpaid', 'no_payment_required', 'failed')
  )
);

create trigger orders_protect_fulfilled
  before update on public.orders
  for each row
  execute function private.protect_fulfilled_order();

create table public.order_items (
  id bigint generated always as identity primary key,
  order_id bigint not null references public.orders (id) on delete cascade,
  product_id bigint references public.products (id) on delete set null,
  quantity integer not null,
  unit_amount integer not null,
  product_name text not null,
  constraint order_items_quantity_positive check (quantity > 0),
  constraint order_items_unit_amount_nonnegative check (unit_amount >= 0),
  constraint order_items_order_name_unique unique (order_id, product_name)
);

create index order_items_product_id_idx on public.order_items (product_id);

-- Reads the caller's request header. Does not touch the secret table.
create or replace function private.fulfillment_candidate()
returns text
language sql
stable
set search_path = ''
as $$
  select coalesce(
    headers->>'x-fulfillment-secret',
    headers->>'X-Fulfillment-Secret'
  )
  from (
    select coalesce(
      nullif(pg_catalog.current_setting('request.headers', true), ''),
      '{}'
    )::json as headers
  ) as request_headers;
$$;

revoke all on function private.fulfillment_candidate() from public;
grant execute on function private.fulfillment_candidate() to anon, authenticated, service_role;

revoke all on function private.fulfillment_secret_matches(text) from public;
grant execute on function private.fulfillment_secret_matches(text) to anon, authenticated, service_role;

grant usage on schema private to anon, authenticated, service_role;
revoke all on table private.fulfillment_secret from public, anon, authenticated;

alter table public.orders enable row level security;
alter table public.order_items enable row level security;

create policy orders_fulfillment_select
  on public.orders
  for select
  to anon, authenticated
  using ((select private.fulfillment_secret_matches(private.fulfillment_candidate())));

create policy orders_fulfillment_insert
  on public.orders
  for insert
  to anon, authenticated
  with check ((select private.fulfillment_secret_matches(private.fulfillment_candidate())));

create policy orders_fulfillment_update
  on public.orders
  for update
  to anon, authenticated
  using ((select private.fulfillment_secret_matches(private.fulfillment_candidate())))
  with check ((select private.fulfillment_secret_matches(private.fulfillment_candidate())));

create policy order_items_fulfillment_select
  on public.order_items
  for select
  to anon, authenticated
  using ((select private.fulfillment_secret_matches(private.fulfillment_candidate())));

create policy order_items_fulfillment_insert
  on public.order_items
  for insert
  to anon, authenticated
  with check ((select private.fulfillment_secret_matches(private.fulfillment_candidate())));

create policy order_items_fulfillment_update
  on public.order_items
  for update
  to anon, authenticated
  using ((select private.fulfillment_secret_matches(private.fulfillment_candidate())))
  with check ((select private.fulfillment_secret_matches(private.fulfillment_candidate())));

revoke all on table public.orders from public, anon, authenticated;
grant select, insert, update on table public.orders to anon, authenticated;
grant select, insert, update, delete on table public.orders to service_role;
grant usage, select on sequence public.orders_id_seq to anon, authenticated, service_role;

revoke all on table public.order_items from public, anon, authenticated;
grant select, insert, update on table public.order_items to anon, authenticated;
grant select, insert, update, delete on table public.order_items to service_role;
grant usage, select on sequence public.order_items_id_seq to anon, authenticated, service_role;

insert into public.products (
  slug,
  name,
  description,
  price,
  size_label,
  category,
  how_to_use
)
values
  (
    'cleansing-balm',
    'Cleansing balm',
    'A honey and oil balm that melts sunscreen and makeup off dry skin. It rinses away with a warm cloth and leaves the face clean rather than tight.',
    28.00,
    '80 ml',
    'cleanse',
    array[
      'Scoop a hazelnut amount onto dry hands.',
      'Massage it over a dry face until makeup and sunscreen loosen.',
      'Wipe it off with a warm wet cloth, then rinse with water.'
    ]
  ),
  (
    'raw-honey-serum',
    'Raw honey serum',
    'A thin layer of honey, glycerin, and panthenol for skin that feels tight after cleansing. Press it on before the moisturizer.',
    42.00,
    '30 ml',
    'treat',
    array[
      'After cleansing, press two drops over a damp face.',
      'Wait a minute so it sinks in instead of pilling.',
      'Follow with the daily moisturizer, or the night oil after dark.'
    ]
  ),
  (
    'daily-moisturizer',
    'Daily moisturizer',
    'A light honey and oat cream for the daytime. It softens the face without sitting on it.',
    36.00,
    '50 ml',
    'moisturize',
    array[
      'Warm a pea-sized amount between your fingers.',
      'Press it over the serum, including the neck.',
      'Leave it. Sunscreen goes on after, once the cream has settled.'
    ]
  ),
  (
    'night-oil',
    'Night oil',
    'Three oils and a little honey for the last step at night. It stays on the skin while you sleep.',
    38.00,
    '30 ml',
    'moisturize',
    array[
      'Use it at night, after the serum.',
      'Warm two drops between your palms.',
      'Press it over the face. Do not rub it in hard.'
    ]
  ),
  (
    'honey-clay-mask',
    'Honey clay mask',
    'Honey and kaolin, left on for ten minutes. It draws the day off without leaving the skin chalky.',
    32.00,
    '60 ml',
    'mask',
    array[
      'Apply a thin layer to clean, dry skin, avoiding the eyes.',
      'Leave it for ten minutes. Do not let it dry to a crack.',
      'Rinse with lukewarm water and follow with the moisturizer.'
    ]
  );
