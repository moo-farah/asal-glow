# Database

Schema for the Asal Glow shop lives in `migrations/`. Sample products are in `seed.sql`.

## Tables

| Schema | Table | Purpose |
| ------ | ----- | ------- |
| `public` | `products` | Published catalog |
| `public` | `orders` | Stripe Checkout sessions |
| `public` | `order_items` | Paid line items |
| `private` | `fulfillment` | Secret for server order writes (RLS) |

The cart is **not** stored in Postgres (HTTP cookie only).

## After migrating

1. Set the fulfillment secret to match `.env.local`:

```sql
update private.fulfillment
set secret = 'your-fulfillment-secret'
where id = true;
```

2. Run `seed.sql` or insert your own products.

3. Create a **public** Storage bucket `product-images` and set `products.image_url` to each object’s public URL.

## Apply locally with Supabase CLI

```bash
supabase link --project-ref <ref>
supabase db push
```

Or paste `migrations/*.sql` into the Supabase SQL editor.