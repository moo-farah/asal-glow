import { NextResponse } from "next/server"
import { createClient } from "@/utils/supabase/server"
import { toMinorUnits } from "@/lib/money"
import {
  CHECKOUT_CURRENCY,
  CHECKOUT_INTEGRATION_ID,
  getStripe,
} from "@/lib/stripe"

function redirectHome(request: Request, code: string) {
  const home = new URL("/", request.url)
  home.searchParams.set("checkout_error", code)
  return NextResponse.redirect(home, 303)
}

export async function POST(request: Request) {
  const formData = await request.formData()
  const productId = Number(formData.get("productId"))
  if (!Number.isInteger(productId) || productId < 1) {
    return redirectHome(request, "missing_product")
  }

  const supabase = await createClient()
  const { data: product, error } = await supabase
    .from("products")
    .select("id, name, description, price, image_url")
    .eq("id", productId)
    .maybeSingle()

  if (error || !product) {
    return redirectHome(request, "missing_product")
  }

  const unitAmount = toMinorUnits(Number(product.price), CHECKOUT_CURRENCY)
  if (unitAmount == null) {
    return redirectHome(request, "invalid_price")
  }

  const origin = new URL(request.url).origin
  const imageUrl =
    typeof product.image_url === "string" &&
    product.image_url.startsWith("https://")
      ? [product.image_url]
      : undefined

  try {
    const session = await getStripe().checkout.sessions.create({
      mode: "payment",
      ui_mode: "hosted_page",
      origin_context: "web",
      adaptive_pricing: { enabled: true },
      integration_identifier: CHECKOUT_INTEGRATION_ID,
      client_reference_id: String(product.id),
      metadata: { product_id: String(product.id) },
      success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/checkout/cancel`,
      line_items: [
        {
          quantity: 1,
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
        },
      ],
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
