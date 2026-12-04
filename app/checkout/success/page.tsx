import Link from "next/link"
import { Suspense } from "react"

export default function SuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>
}) {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-4 px-6 py-16">
      <Suspense fallback={<p className="text-sm text-muted-foreground">Loading…</p>}>
        <SuccessDetails searchParams={searchParams} />
      </Suspense>
    </main>
  )
}

async function SuccessDetails({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>
}) {
  const { session_id: sessionId } = await searchParams

  return (
    <>
      <h1 className="text-3xl font-medium tracking-tight">Payment received</h1>
      <p className="text-sm text-muted-foreground">
        Stripe is confirming the payment. The order is recorded when that
        confirmation arrives, including for payment methods that settle later.
      </p>
      {sessionId ? (
        <p className="text-sm text-muted-foreground">Reference {sessionId}</p>
      ) : null}
      <Link href="/" className="text-sm underline underline-offset-4">
        Back to the shop
      </Link>
    </>
  )
}
