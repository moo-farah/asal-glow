import { Suspense } from "react"
import { CheckoutErrorAlert } from "@/components/checkout-error-alert"
import { ProductList } from "@/components/product-list"
import { ShopHero } from "@/components/shop-hero"
import { listPublishedProducts } from "@/features/catalog/queries"
import { Skeleton } from "@/components/ui/skeleton"

function ProductListFallback() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 3 }).map((_, index) => (
        <Skeleton key={index} className="h-80 w-full rounded-xl" />
      ))}
    </div>
  )
}

async function CheckoutErrorFromSearch({
  searchParams,
}: {
  searchParams: PageProps<"/">["searchParams"]
}) {
  const params = await searchParams
  const checkoutError = Array.isArray(params.checkout_error)
    ? params.checkout_error[0]
    : params.checkout_error

  return <CheckoutErrorAlert code={checkoutError} />
}

async function ShopProducts() {
  const products = await listPublishedProducts()
  return <ProductList products={products} />
}

export default function HomePage({
  searchParams,
}: PageProps<"/">) {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-6 py-12">
      <ShopHero />
      <Suspense fallback={null}>
        <CheckoutErrorFromSearch searchParams={searchParams} />
      </Suspense>
      <Suspense fallback={<ProductListFallback />}>
        <ShopProducts />
      </Suspense>
    </main>
  )
}