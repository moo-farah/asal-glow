-- Sample catalog rows (run after migration in SQL editor or via psql)

insert into public.products (name, slug, description, price, step, is_published, sort_order)
values
  (
    'Honey Cleanser',
    'honey-cleanser',
    'A gentle cleanse with raw honey notes.',
    22.00,
    'cleanse',
    true,
    1
  ),
  (
    'Glow Serum',
    'glow-serum',
    'Treat dullness and support an even tone.',
    34.00,
    'treat',
    true,
    2
  ),
  (
    'Velvet Moisturizer',
    'velvet-moisturizer',
    'Moisturize without a heavy finish.',
    28.00,
    'moisturize',
    true,
    3
  )
on conflict (slug) do nothing;