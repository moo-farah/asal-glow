"use client"

import { Button } from "@/components/ui/button"

export default function ShopError({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 px-6 py-16">
      <h1 className="font-heading text-4xl text-foreground">
        The shop could not load.
      </h1>
      <p className="max-w-[36rem] leading-relaxed text-muted-foreground">
        Refresh the page. If it keeps happening, try again in a moment.
      </p>
      <Button type="button" className="self-start" onClick={() => reset()}>
        Try again
      </Button>
    </main>
  )
}
