# Asal Glow

Honey skincare e-commerce built with Next.js. Shoppers browse a short product range (cleanse, treat, moisturize), add items to a cart, and pay through **Stripe Hosted Checkout**. Product data lives in **Supabase**; the cart is stored in a **cookie** on the server.

## Overview

| Layer | Technology |
| ----- | ---------- |
| App | [Next.js 16](https://nextjs.org) App Router, React 19 |
| UI | [shadcn/ui](https://ui.shadcn.com) (radix-nova), Tailwind CSS 4 |
| Catalog & future orders | [Supabase](https://supabase.com) Postgres + Storage |
| Payments | [Stripe](https://stripe.com) Checkout Sessions |

Visual identity (powder, burgundy, amber) is defined in [`DESIGN.md`](./DESIGN.md) and implemented as CSS variables in `app/globals.css`.

## How it works

```text
Shopper                    Next.js                         External
   |                          |                                |
   |-- GET / (shop) --------->| listPublishedProducts()        |
   |                          |------ Supabase products ------>|
   |<-- product grid ---------|                                |
   |                          |                                |
   |-- Add to cart ---------->| cookie cart (asal-cart)        |
   |                          |                                |
   |-- GET /cart ------------>| read cart + load products      |
   |-- POST /api/checkout ---->| build line items from DB prices|
   |                          |------ create session --------->| Stripe
   |<-- redirect -------------|<---------------- checkout URL -|
   |-- pay on Stripe ----------------------------------------->|
   |<-- /checkout/success or /checkout/cancel ----------------|
```

1. **Shop (`/`)** — Server components load **published** rows from `products` via `features/catalog/queries.ts` and the public Supabase client (`utils/supabase/public.ts`). Prices come from the database, not the browser.

2. **Cart** — `features/cart/store.ts` reads and writes an HTTP-only cookie. Server actions in `features/cart/actions.ts` add lines. No cart table in Postgres.

3. **Checkout (`POST /api/checkout`)** — Reads the cookie, validates each `productId` against Supabase, converts dollar prices to cents (`lib/money.ts`), and creates a Stripe Checkout Session (`lib/stripe.ts`). Hosted checkout collects payment and shipping. Errors redirect to `/?checkout_error=…`.

4. **After payment** — Stripe sends events to `POST /api/webhooks/stripe`. `lib/orders.ts` upserts `orders` and `order_items` using the fulfillment secret header. The success page clears the cart.

Guests can shop without signing in. Supabase Auth helpers exist in `utils/supabase/server.ts` for a future account and order-history flow.

## Project structure

```text
app/
  page.tsx, cart/, checkout/     # Pages
  api/checkout/route.ts          # Start Stripe checkout
components/                      # Site header, product cards, shadcn ui/
features/
  catalog/                       # Product queries
  cart/                          # Cookie cart + actions
lib/                             # money, stripe
utils/supabase/                  # public + server clients
DESIGN.md                        # Design system spec
```

## Prerequisites

- Node.js 20+
- A Supabase project (database + optional Storage for images)
- A Stripe account (test mode for development)

## Environment variables

Create `.env.local` in the project root (never commit it):

| Variable | Required for | Notes |
| -------- | ------------- | ----- |
| `NEXT_PUBLIC_SUPABASE_URL` | Catalog | Project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Catalog | Publishable key |
| `STRIPE_SECRET_KEY` | Checkout | `sk_test_…` in development |
| `FULFILLMENT_SECRET` | Webhooks / orders (planned) | Shared secret for order writes + RLS |
| `STRIPE_WEBHOOK_SECRET` | Webhooks (planned) | From Stripe Dashboard or `stripe listen` |

`STRIPE_PUBLISHABLE_KEY` is optional for hosted Checkout (all charging uses the secret key on the server).

## Database

Migrations live in [`supabase/migrations/`](./supabase/migrations/). See [`supabase/README.md`](./supabase/README.md).

| Schema | Table | Purpose |
| ------ | ----- | ------- |
| `public` | `products` | Catalog |
| `public` | `orders` | Stripe Checkout sessions |
| `public` | `order_items` | Paid lines |
| `private` | `fulfillment` | RLS gate for server writes |

Sample rows: [`supabase/seed.sql`](./supabase/seed.sql).

After migrate, sync the DB secret with your app:

```sql
update private.fulfillment set secret = '<same as FULFILLMENT_SECRET>' where id = true;
```

Product images: public Storage bucket **`product-images`**; HTTPS URLs in `products.image_url`.

## Local development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

If Turbopack reports a corrupted cache (`Failed to open database`), stop the dev server, remove `.next`, and run `npm run dev` again. Use a single dev server at a time.

### Test a payment

1. Add a product to the cart and open `/cart`.
2. Click **Checkout** (uses Stripe test mode with `sk_test_…`).
3. Card: `4242 4242 4242 4242`, any future expiry, any CVC ([Stripe test cards](https://docs.stripe.com/testing)).

For local webhooks (when implemented):

```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

Use the signing secret from that command as `STRIPE_WEBHOOK_SECRET`.

## Scripts

| Command | Description |
| ------- | ----------- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Serve production build |
| `npm run lint` | ESLint |

## Deploy

Deploy on [Vercel](https://vercel.com) by connecting this repository. Framework preset: **Next.js**. No `vercel.json` is required.

Set the same environment variables in the Vercel project settings. After deploy, add a Stripe webhook endpoint pointing to `https://<your-domain>/api/webhooks/stripe` for checkout session events.

## Design system

See [`DESIGN.md`](./DESIGN.md). UI uses semantic tokens (`bg-background`, `text-primary`, `font-heading`, etc.) and shadcn components under `components/ui/`.

## License

Private project (`"private": true` in `package.json`).