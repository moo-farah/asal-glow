import { NextResponse } from "next/server"
import type Stripe from "stripe"
import { getProductsByIds } from "@/features/catalog/queries"
import { readCart } from "@/features/cart/store"
import { toMinorUnits } from "@/lib/money"
import {
  CHECKOUT_CURRENCY,
  CHECKOUT_INTEGRATION_ID,
  getStripe,
} from "@/lib/stripe"

const SHIPPING_COUNTRIES = [
  "US",
  "CA",
  "GB",
  "IE",
  "AU",
  "NZ",
  "AE",
  "SA",
  "KE",
  "ET",
  "SO",
  "DJ",
  "DE",
  "FR",
  "NL",
  "SE",
  "NO",
  "DK",
  "FI",
  "IT",
  "ES",
  "PT",
  "BE",
  "CH",
  "AT",
  "PL",
  "SG",
  "JP",
  "KR",
  "IN",
  "ZA",
  "NG",
  "GH",
] as const satisfies ReadonlyArray<
  Stripe.Checkout.SessionCreateParams.ShippingAddressCollection.AllowedCountry
>

function redirectHome(request: Request, code: string) {
  const home = new URL("/", request.url)
  home.searchParams.set("checkout_error", code)
  return NextResponse.redirect(home, 303)
}

export async function POST(request: Request) {
  const cart = await readCart()
  if (cart.length === 0) {
    return redirectHome(request, "empty_cart")
  }

  const products = await getProductsByIds(cart.map((line) => line.productId))
  const byId = new Map(products.map((product) => [product.id, product]))
  const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = []

  for (const line of cart) {
    const product = byId.get(line.productId)
    if (!product) {
      return redirectHome(request, "missing_product")
    }

    const unitAmount = toMinorUnits(product.price, CHECKOUT_CURRENCY)
    if (unitAmount == null) {
      return redirectHome(request, "invalid_price")
    }

    const imageUrl =
      typeof product.image_url === "string" &&
      product.image_url.startsWith("https://")
        ? [product.image_url]
        : undefined

    lineItems.push({
      quantity: line.quantity,
      price_data: {
        currency: CHECKOUT_CURRENCY,
        unit_amount: unitAmount,
        product_data: {
          name: product.name,
          description: product.description ?? undefined,
          images: imageUrl,
          metadata: { product_id: String(product.id) },
        },
      },
    })
  }

  const origin = new URL(request.url).origin

  try {
    const session = await getStripe().checkout.sessions.create({
      mode: "payment",
      ui_mode: "hosted_page",
      origin_context: "web",
      adaptive_pricing: { enabled: true },
      integration_identifier: CHECKOUT_INTEGRATION_ID,
      shipping_address_collection: {
        allowed_countries: [...SHIPPING_COUNTRIES],
      },
      success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/checkout/cancel`,
      line_items: lineItems,
    })

    if (!session.url) {
      return redirectHome(request, "checkout_failed")
    }

    return NextResponse.redirect(session.url, 303)
  } catch (checkoutError) {
    console.error("Checkout session creation failed", checkoutError)
    return redirectHome(request, "checkout_failed")
  }
}
