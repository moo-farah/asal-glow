import { Suspense } from "react"
import { ProductGrid } from "@/features/catalog/components/product-grid"
import { ProductGridSkeleton } from "@/features/catalog/components/product-grid-skeleton"
import { getProducts } from "@/features/catalog/queries"

export const metadata = {
  title: "Shop",
}

export default function ShopPage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-6 py-12">
      <div className="flex max-w-xl flex-col gap-3">
        <h1 className="text-4xl font-medium tracking-tight">Shop</h1>
        <p className="text-muted-foreground">The balms currently in the shop.</p>
      </div>
      <Suspense fallback={<ProductGridSkeleton />}>
        <ShopCatalog />
      </Suspense>
    </main>
  )
}

async function ShopCatalog() {
  const products = await getProducts()
  return <ProductGrid products={products} />
}
