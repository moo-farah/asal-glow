import Image from "next/image"
import { formatMajorAmount } from "@/lib/money"
import type { Product } from "@/features/catalog/types"
import { AddToCartButton } from "@/components/add-to-cart-button"
import { StepBadge } from "@/components/step-badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { AspectRatio } from "@/components/ui/aspect-ratio"

export function ProductCard({ product }: { product: Product }) {
  const imageUrl =
    product.image_url && product.image_url.startsWith("https://")
      ? product.image_url
      : null

  return (
    <Card>
      <CardHeader>
        <StepBadge step={product.step} />
        <CardTitle>{product.name}</CardTitle>
        {product.description ? (
          <CardDescription>{product.description}</CardDescription>
        ) : null}
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <AspectRatio
          ratio={4 / 5}
          className="overflow-hidden rounded-lg bg-muted"
        >
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={product.name}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 33vw"
            />
          ) : null}
        </AspectRatio>
        <p className="font-heading text-lg text-foreground">
          {formatMajorAmount(product.price)}
        </p>
      </CardContent>
      <CardFooter>
        <AddToCartButton productId={product.id} />
      </CardFooter>
    </Card>
  )
}