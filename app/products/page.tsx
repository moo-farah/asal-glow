import type { Metadata } from "next"
import { ProductIndex } from "@/components/product-index"

export const metadata: Metadata = {
  title: "Products",
  description: "The Asal Glow range: five honey skincare formulas.",
}

export default function ProductsPage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-6 pb-16">
      <section className="flex max-w-[36rem] flex-col gap-3">
        <h1 className="font-heading text-4xl text-foreground">Products</h1>
        <p className="leading-relaxed text-muted-foreground">
          Five formulas. Each row shows the size and the price.
        </p>
      </section>
      <ProductIndex />
    </main>
  )
}
