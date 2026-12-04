import { NextResponse } from "next/server"
import type Stripe from "stripe"
import { recordCheckoutSession } from "@/lib/orders"
import { getStripe } from "@/lib/stripe"

export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature")
  const secret = process.env.STRIPE_WEBHOOK_SECRET
  if (!signature || !secret) {
    return NextResponse.json(
      { error: "Webhook is not configured." },
      { status: 400 }
    )
  }

  const payload = await request.text()
  let event: Stripe.Event
  try {
    event = getStripe().webhooks.constructEvent(payload, signature, secret)
  } catch (error) {
    console.error("Stripe webhook signature verification failed", error)
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 })
  }

  if (
    event.type === "checkout.session.completed" ||
    event.type === "checkout.session.async_payment_succeeded" ||
    event.type === "checkout.session.async_payment_failed"
  ) {
    await recordCheckoutSession(event.data.object, event.type)
  }

  return NextResponse.json({ received: true })
}
