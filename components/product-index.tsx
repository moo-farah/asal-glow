import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { categoryLabel, type Product } from "@/features/catalog/types"
import { formatMajorAmount } from "@/lib/money"
import { getProducts } from "@/features/catalog/queries"

export async function ProductIndex() {
  const products = await getProducts()

  if (products.length === 0) {
    return (
      <p className="text-muted-foreground">
        The range is empty right now. Check back shortly.
      </p>
    )
  }

  return (
    <ul className="flex flex-col">
      {products.map((product) => (
        <li key={product.id} className="border-b border-border">
          <ProductRow product={product} />
        </li>
      ))}
    </ul>
  )
}

function ProductRow({ product }: { product: Product }) {
  return (
    <Link
      href={`/products/${product.slug}`}
      className="flex flex-col gap-3 py-5 sm:flex-row sm:items-center sm:justify-between"
    >
      <span className="flex items-center gap-4">
        <ProductImage name={product.name} imageUrl={product.image_url} />
        <span className="flex flex-col gap-1">
          <span className="font-heading text-2xl text-foreground">
            {product.name}
          </span>
          <span className="flex items-center gap-2">
            <Badge variant="outline">{categoryLabel[product.category]}</Badge>
            <span className="text-sm text-muted-foreground">
              {product.size_label}
            </span>
          </span>
        </span>
      </span>
      <span className="text-sm text-foreground">
        {formatMajorAmount(product.price, "usd")}
      </span>
    </Link>
  )
}

export function ProductImage({
  name,
  imageUrl,
  size = "thumb",
}: {
  name: string
  imageUrl: string | null
  size?: "thumb" | "hero"
}) {
  if (!imageUrl) {
    return <ProductMark name={name} />
  }

  return (
    <img
      src={imageUrl}
      alt={name}
      className={
        size === "hero"
          ? "aspect-[4/5] w-full max-w-xs object-cover"
          : "aspect-[4/5] w-12 shrink-0 object-cover"
      }
    />
  )
}

export function ProductMark({ name }: { name: string }) {
  return (
    <span
      aria-hidden
      className="flex size-12 shrink-0 items-center justify-center rounded-full bg-amber font-heading text-lg text-burgundy"
    >
      {name.slice(0, 1)}
    </span>
  )
}
