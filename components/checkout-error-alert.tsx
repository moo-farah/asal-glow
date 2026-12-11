import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

const messages: Record<string, string> = {
  empty_cart: "Your cart is empty. Add a product before checkout.",
  missing_product: "A product in your cart is no longer available.",
  invalid_price: "A product price could not be used for checkout.",
  checkout_failed: "Checkout could not start. Try again in a moment.",
}

export function CheckoutErrorAlert({ code }: { code: string | undefined }) {
  if (!code) {
    return null
  }
  const message = messages[code] ?? "Checkout did not complete."

  return (
    <Alert variant="destructive">
      <AlertTitle>Checkout</AlertTitle>
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  )
}