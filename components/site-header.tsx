import Link from "next/link"
import { Suspense } from "react"
import { SiteNav } from "@/components/site-nav"
import { getCartCount } from "@/features/cart/store"

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background">
      <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-6 px-6 py-4">
        <Link href="/" className="font-heading text-lg text-foreground">
          Asal Glow
        </Link>
        <Suspense fallback={<SiteNav count={0} />}>
          <CartNav />
        </Suspense>
      </div>
    </header>
  )
}

async function CartNav() {
  const count = await getCartCount()
  return <SiteNav count={count} />
}
