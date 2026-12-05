import { Suspense } from "react"
import { CheckoutError } from "@/features/catalog/components/checkout-error"
import { ProductGrid } from "@/features/catalog/components/product-grid"
import { ProductGridSkeleton } from "@/features/catalog/components/product-grid-skeleton"
import { getProducts } from "@/features/catalog/queries"

export default function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ checkout_error?: string }>
}) {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-10 px-6 py-12">
      <div className="flex max-w-xl flex-col gap-3">
        <h1 className="text-4xl font-medium tracking-tight">Asal Glow</h1>
        <p className="text-muted-foreground">
          Honey balm, made to be used every day.
        </p>
      </div>
      <Suspense fallback={<ProductGridSkeleton />}>
        <HomeCatalog searchParams={searchParams} />
      </Suspense>
    </main>
  )
}

async function HomeCatalog({
  searchParams,
}: {
  searchParams: Promise<{ checkout_error?: string }>
}) {
  const [{ checkout_error: checkoutError }, products] = await Promise.all([
    searchParams,
    getProducts(),
  ])

  return (
    <div className="flex flex-col gap-6">
      <CheckoutError code={checkoutError} />
      <ProductGrid products={products} />
    </div>
  )
}
