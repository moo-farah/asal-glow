"use client"

import { Button } from "@/components/ui/button"

export default function ShopError({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-4 px-6 py-16">
      <h1 className="text-3xl font-medium tracking-tight">The shop could not load</h1>
      <p className="text-sm text-muted-foreground">
        The product list did not come back. Try again.
      </p>
      <Button type="button" onClick={reset}>
        Try again
      </Button>
    </main>
  )
}
