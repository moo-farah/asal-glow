import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { ProductImage, ProductMark } from "@/components/product-index"
import { addToCart } from "@/features/cart/actions"
import { getProductBySlug, getProducts } from "@/features/catalog/queries"
import { categoryLabel } from "@/features/catalog/types"
import { formatMajorAmount } from "@/lib/money"

export const instant = false

export async function generateStaticParams() {
  const products = await getProducts()
  return products.map((product) => ({ slug: product.slug }))
}

export async function generateMetadata({
  params,
}: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params
  const product = await getProductBySlug(slug)
  if (!product) {
    return { title: "Product" }
  }

  return {
    title: product.name,
    description: product.description ?? undefined,
  }
}

export default async function ProductPage({
  params,
}: PageProps<"/products/[slug]">) {
  const { slug } = await params
  const product = await getProductBySlug(slug)
  if (!product) {
    notFound()
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-6 pb-16">
      <article className="flex max-w-[36rem] flex-col gap-6">
        {product.image_url ? (
          <ProductImage
            name={product.name}
            imageUrl={product.image_url}
            size="hero"
          />
        ) : null}
        <div className="flex items-center gap-4">
          {product.image_url ? null : <ProductMark name={product.name} />}
          <div className="flex flex-col gap-2">
            <h1 className="font-heading text-4xl text-foreground">
              {product.name}
            </h1>
            <div className="flex items-center gap-2">
              <Badge variant="outline">{categoryLabel[product.category]}</Badge>
              <span className="text-sm text-muted-foreground">
                {product.size_label}
              </span>
            </div>
          </div>
        </div>
        <p className="text-lg text-foreground">
          {formatMajorAmount(product.price, "usd")}
        </p>
        {product.description ? (
          <p className="leading-relaxed text-muted-foreground">
            {product.description}
          </p>
        ) : null}
        <Separator />
        <section className="flex flex-col gap-3">
          <h2 className="font-heading text-2xl text-foreground">How to use</h2>
          <ol className="flex list-decimal flex-col gap-2 pl-5 leading-relaxed text-foreground">
            {product.how_to_use.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </section>
        <form action={addToCart}>
          <input type="hidden" name="productId" value={product.id} />
          <Button type="submit">Add to cart</Button>
        </form>
      </article>
      <Link
        href="/products"
        className="text-sm text-foreground underline underline-offset-4"
      >
        All products
      </Link>
    </main>
  )
}
