import Link from "next/link"
import { Suspense } from "react"
import { ClearCart } from "@/components/clear-cart"
import { Button } from "@/components/ui/button"

export default function SuccessPage({
  searchParams,
}: PageProps<"/checkout/success">) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 px-6 py-16">
      <Suspense fallback={<p className="text-sm text-muted-foreground">Loading</p>}>
        <SuccessDetails searchParams={searchParams} />
      </Suspense>
    </main>
  )
}

async function SuccessDetails({
  searchParams,
}: {
  searchParams: PageProps<"/checkout/success">["searchParams"]
}) {
  const { session_id: sessionId } = await searchParams
  const reference = Array.isArray(sessionId) ? sessionId[0] : sessionId

  return (
    <>
      <ClearCart />
      <h1 className="font-heading text-4xl text-foreground">Payment received</h1>
      <p className="max-w-[36rem] leading-relaxed text-muted-foreground">
        Stripe is confirming the payment. The order is saved when that
        confirmation arrives, including when a payment method settles later.
      </p>
      {reference ? (
        <p className="text-sm text-muted-foreground">Reference {reference}</p>
      ) : null}
      <Button asChild variant="link" className="self-start">
        <Link href="/">Back to the shop</Link>
      </Button>
    </>
  )
}
