import Link from "next/link"
import { notFound } from "next/navigation"
import { AspectRatio } from "@/components/ui/aspect-ratio"
import { Button } from "@/components/ui/button"
import { getProduct } from "@/features/catalog/queries"
import { formatMajorAmount } from "@/lib/money"
import { CHECKOUT_CURRENCY } from "@/lib/stripe"

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const productId = Number(id)
  if (!Number.isInteger(productId) || productId < 1) {
    notFound()
  }

  const product = await getProduct(productId)
  if (!product) {
    notFound()
  }

  const price = Number.isFinite(product.price)
    ? formatMajorAmount(product.price, CHECKOUT_CURRENCY)
    : null
  const image =
    product.image_url?.startsWith("https://") === true
      ? product.image_url
      : null

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-6 py-12">
      <div className="grid items-start gap-8 md:grid-cols-2">
        <AspectRatio ratio={1} className="overflow-hidden rounded-xl bg-muted">
          {image ? (
            <img
              src={image}
              alt={product.name}
              className="size-full object-cover"
            />
          ) : null}
        </AspectRatio>
        <div className="flex max-w-md flex-col gap-6">
          <div className="flex flex-col gap-3">
            <h1 className="text-4xl font-medium tracking-tight">{product.name}</h1>
            {price ? <p className="text-sm">{price}</p> : null}
            {product.description ? (
              <p className="text-muted-foreground">{product.description}</p>
            ) : null}
          </div>
          <form action="/api/checkout" method="post">
            <input type="hidden" name="productId" value={product.id} />
            <Button type="submit" size="lg">
              Buy now
            </Button>
          </form>
          <Button variant="link" asChild>
            <Link href="/shop">Back to the shop</Link>
          </Button>
        </div>
      </div>
    </main>
  )
}
