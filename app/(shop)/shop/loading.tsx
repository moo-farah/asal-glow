import { Skeleton } from "@/components/ui/skeleton"
import { ProductGridSkeleton } from "@/features/catalog/components/product-grid-skeleton"

export default function ShopLoading() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-6 py-12">
      <Skeleton className="h-10 w-28" />
      <ProductGridSkeleton />
    </main>
  )
}
