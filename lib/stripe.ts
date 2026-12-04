import Stripe from "stripe"

let stripeClient: Stripe | null = null

export function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY
  if (!key) {
    throw new Error("Missing STRIPE_SECRET_KEY")
  }

  if (!stripeClient) {
    stripeClient = new Stripe(key)
  }

  return stripeClient
}

export const CHECKOUT_CURRENCY = "usd"

// Plan identifier plus an 8-letter suffix so this flow can be compared in the Dashboard.
export const CHECKOUT_INTEGRATION_ID = "hosted_web_0001_mkrxplwd"
