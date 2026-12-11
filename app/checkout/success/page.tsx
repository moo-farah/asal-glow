import Link from "next/link"
import { Suspense } from "react"
import { ClearCart } from "@/components/clear-cart"
import { Button } from "@/components/ui/button"

export const instant = false

async function SuccessReference({
  searchParams,
}: {
  searchParams: PageProps<"/checkout/success">["searchParams"]
}) {
  const params = await searchParams
  const sessionId = Array.isArray(params.session_id)
    ? params.session_id[0]
    : params.session_id

  if (!sessionId) {
    return null
  }

  return (
    <p className="text-sm text-muted-foreground">Reference {sessionId}</p>
  )
}

export default function SuccessPage({
  searchParams,
}: PageProps<"/checkout/success">) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 px-6 py-16">
      <ClearCart />
      <h1 className="font-heading text-4xl text-foreground">Payment received</h1>
      <p className="max-w-xl leading-relaxed text-muted-foreground">
        Stripe is confirming the payment. Your order is saved when that
        confirmation arrives.
      </p>
      <Suspense fallback={null}>
        <SuccessReference searchParams={searchParams} />
      </Suspense>
      <Button asChild variant="link" className="self-start">
        <Link href="/">Back to the shop</Link>
      </Button>
    </main>
  )
}