import Link from "next/link"
import { AspectRatio } from "@/components/ui/aspect-ratio"
import {
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import type { Product } from "@/features/catalog/types"
import { formatMajorAmount } from "@/lib/money"
import { CHECKOUT_CURRENCY } from "@/lib/stripe"

export function ProductCard({ product }: { product: Product }) {
  const price = Number.isFinite(product.price)
    ? formatMajorAmount(product.price, CHECKOUT_CURRENCY)
    : null
  const image =
    product.image_url?.startsWith("https://") === true
      ? product.image_url
      : null

  return (
    <Card>
      <Link href={`/shop/${product.id}`} className="block">
        <AspectRatio ratio={1}>
          {image ? (
            <img
              src={image}
              alt={product.name}
              className="size-full object-cover"
            />
          ) : (
            <div className="size-full bg-muted" />
          )}
        </AspectRatio>
      </Link>
      <CardHeader>
        <CardTitle>
          <Link href={`/shop/${product.id}`}>{product.name}</Link>
        </CardTitle>
        {product.description ? (
          <CardDescription className="line-clamp-2">
            {product.description}
          </CardDescription>
        ) : null}
        {price ? <CardAction>{price}</CardAction> : null}
      </CardHeader>
    </Card>
  )
}
