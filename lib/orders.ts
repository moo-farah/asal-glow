import { createClient } from "@supabase/supabase-js"
import type Stripe from "stripe"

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

function productId(session: Stripe.Checkout.Session) {
  const raw = session.metadata?.product_id
  if (!raw || !/^\d+$/.test(raw)) {
    return null
  }

  return Number(raw)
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
    product_id: productId(session),
    amount_total: session.amount_total,
    currency: session.currency ?? "usd",
    payment_status: paymentStatus,
    customer_email: session.customer_details?.email ?? session.customer_email,
    fulfilled_at: payable && !failed ? new Date().toISOString() : null,
  }

  const supabase = getOrderClient()
  const { error } = await supabase.from("orders").upsert(row, {
    onConflict: "stripe_checkout_session_id",
  })

  if (error?.code === "23503") {
    const retry = await supabase.from("orders").upsert(
      { ...row, product_id: null },
      { onConflict: "stripe_checkout_session_id" }
    )
    if (retry.error) {
      throw new Error(retry.error.message)
    }
    return
  }

  if (error) {
    throw new Error(error.message)
  }
}
