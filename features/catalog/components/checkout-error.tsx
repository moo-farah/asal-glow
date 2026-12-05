import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert"

const checkoutErrors: Record<string, string> = {
  missing_product: "That product is no longer available.",
  invalid_price: "This product cannot be checked out.",
  checkout_failed: "Checkout could not start. Try again.",
}

export function CheckoutError({ code }: { code?: string }) {
  if (!code) {
    return null
  }

  return (
    <Alert variant="destructive">
      <AlertTitle>Checkout did not start</AlertTitle>
      <AlertDescription>
        {checkoutErrors[code] ?? "Checkout could not start. Try again."}
      </AlertDescription>
    </Alert>
  )
}
