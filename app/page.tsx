import { Suspense } from "react"
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert"
import { ProductIndex } from "@/components/product-index"

const checkoutErrors: Record<string, string> = {
  empty_cart: "Your cart is empty. Choose a product before checkout.",
  missing_product: "A product in your cart is no longer available.",
  invalid_price: "A product price could not be charged. Try again in a moment.",
  checkout_failed: "Checkout could not start. Nothing was charged.",
}

export default function HomePage({ searchParams }: PageProps<"/">) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-10 px-6 pb-16">
      <Suspense fallback={null}>
        <CheckoutNotice searchParams={searchParams} />
      </Suspense>
      <section className="flex max-w-[36rem] flex-col gap-4">
        <h1 className="font-heading text-4xl leading-tight text-foreground sm:text-5xl">
          Five jars of honey skincare.
        </h1>
        <p className="text-base leading-relaxed text-muted-foreground">
          Cleansing balm, a serum, a day cream, a night oil, and a clay mask.
          That is the whole range.
        </p>
      </section>
      <ProductIndex />
    </main>
  )
}

async function CheckoutNotice({
  searchParams,
}: {
  searchParams: PageProps<"/">["searchParams"]
}) {
  const params = await searchParams
  const raw = params.checkout_error
  const code = Array.isArray(raw) ? raw[0] : raw
  if (!code) {
    return null
  }

  return (
    <Alert variant="destructive">
      <AlertTitle>Checkout</AlertTitle>
      <AlertDescription>
        {checkoutErrors[code] ??
          "Checkout could not start. Nothing was charged."}
      </AlertDescription>
    </Alert>
  )
}
