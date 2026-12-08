import { createClient } from "@supabase/supabase-js"
import type Stripe from "stripe"
import { getStripe } from "@/lib/stripe"

function getOrderClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  const secret = process.env.FULFILLMENT_SECRET
  if (!url || !key || !secret) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, or FULFILLMENT_SECRET"
    )
  }

  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { "x-fulfillment-secret": secret } },
  })
}

function paymentIntentId(session: Stripe.Checkout.Session) {
  if (typeof session.payment_intent === "string") {
    return session.payment_intent
  }

  return session.payment_intent?.id ?? null
}

function productIdFromMetadata(metadata: Stripe.Metadata | null | undefined) {
  const raw = metadata?.product_id
  if (!raw || !/^\d+$/.test(raw)) {
    return null
  }

  return Number(raw)
}

function namedProduct(product: Stripe.Price["product"] | undefined) {
  if (!product || typeof product === "string") {
    return null
  }
  if ("deleted" in product && product.deleted) {
    return null
  }

  return product
}

function rowsFromLineItems(orderId: number, items: Stripe.LineItem[]) {
  return items.flatMap((item) => {
    const quantity = item.quantity && item.quantity > 0 ? item.quantity : 1
    const unitFromPrice = item.price?.unit_amount
    const unitAmount =
      typeof unitFromPrice === "number"
        ? unitFromPrice
        : Math.round(item.amount_subtotal / quantity)
    if (!Number.isSafeInteger(unitAmount) || unitAmount < 0) {
      return []
    }

    const product = namedProduct(item.price?.product)
    const productName = product?.name || item.description || "Product"

    return [
      {
        order_id: orderId,
        product_id: productIdFromMetadata(product?.metadata),
        quantity,
        unit_amount: unitAmount,
        product_name: productName,
      },
    ]
  })
}

export async function recordCheckoutSession(
  session: Stripe.Checkout.Session,
  eventType: Stripe.Event.Type
) {
  const failed = eventType === "checkout.session.async_payment_failed"
  const payable =
    session.payment_status === "paid" ||
    session.payment_status === "no_payment_required"
  const paymentStatus = failed
    ? "failed"
    : payable
      ? session.payment_status
      : "unpaid"

  const row = {
    stripe_checkout_session_id: session.id,
    stripe_payment_intent_id: paymentIntentId(session),
    amount_total: session.amount_total,
    currency: session.currency ?? "usd",
    payment_status: paymentStatus,
    customer_email: session.customer_details?.email ?? session.customer_email,
    fulfilled_at: payable && !failed ? new Date().toISOString() : null,
  }

  const supabase = getOrderClient()
  const saved = await supabase
    .from("orders")
    .upsert(row, { onConflict: "stripe_checkout_session_id" })
    .select("id")
    .single()

  if (saved.error || !saved.data) {
    throw new Error(saved.error?.message ?? "Order was not saved.")
  }

  const listed = await getStripe().checkout.sessions.listLineItems(session.id, {
    limit: 100,
    expand: ["data.price.product"],
  })
  let itemRows = rowsFromLineItems(saved.data.id, listed.data)

  if (itemRows.length === 0) {
    const fallbackId = productIdFromMetadata(session.metadata)
    if (fallbackId != null && session.amount_total != null) {
      itemRows = [
        {
          order_id: saved.data.id,
          product_id: fallbackId,
          quantity: 1,
          unit_amount: session.amount_total,
          product_name: "Product",
        },
      ]
    }
  }

  if (itemRows.length === 0) {
    return
  }

  const inserted = await supabase
    .from("order_items")
    .upsert(itemRows, { onConflict: "order_id,product_name" })

  if (inserted.error?.code === "23503") {
    const retry = await supabase.from("order_items").upsert(
      itemRows.map((item) => ({ ...item, product_id: null })),
      { onConflict: "order_id,product_name" }
    )
    if (retry.error) {
      throw new Error(retry.error.message)
    }
    return
  }

  if (inserted.error) {
    throw new Error(inserted.error.message)
  }
}
