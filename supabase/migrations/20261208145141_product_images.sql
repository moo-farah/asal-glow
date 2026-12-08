-- Public catalog photos. Anyone with the URL can view a file.
-- Writes stay closed: there is no insert policy for anon or authenticated.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 5242880, array['image/jpeg'])
on conflict (id) do update
set public = true,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

update public.products
set image_url = 'https://xapnceunmmundqfneqff.supabase.co/storage/v1/object/public/product-images/' || slug || '.jpg'
where slug in (
  'cleansing-balm',
  'raw-honey-serum',
  'daily-moisturizer',
  'night-oil',
  'honey-clay-mask'
);
