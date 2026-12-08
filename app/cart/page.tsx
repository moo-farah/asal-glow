import Link from "next/link"
import { Suspense } from "react"
import { Minus, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty"
import { ProductImage } from "@/components/product-index"
import { removeFromCart, setQuantity } from "@/features/cart/actions"
import { MAX_QUANTITY, readCart } from "@/features/cart/store"
import { getProductsByIds } from "@/features/catalog/queries"
import { formatMajorAmount } from "@/lib/money"

export default function CartPage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-6 pb-16">
      <h1 className="font-heading text-4xl text-foreground">Cart</h1>
      <Suspense fallback={<Skeleton className="h-40 w-full" />}>
        <CartContents />
      </Suspense>
    </main>
  )
}

async function CartContents() {
  const lines = await readCart()
  const products = await getProductsByIds(lines.map((line) => line.productId))
  const byId = new Map(products.map((product) => [product.id, product]))
  const items = lines.flatMap((line) => {
    const product = byId.get(line.productId)
    return product ? [{ ...line, product }] : []
  })

  if (items.length === 0) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyTitle>Your cart is empty.</EmptyTitle>
          <EmptyDescription>
            The range is five products. Start with one.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button asChild>
            <Link href="/products">See the products</Link>
          </Button>
        </EmptyContent>
      </Empty>
    )
  }

  return <CartList items={items} />
}

function CartList({
  items,
}: {
  items: Array<{
    productId: number
    quantity: number
    product: {
      id: number
      slug: string
      name: string
      price: number
      size_label: string
      image_url: string | null
    }
  }>
}) {
  const total = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  )

  return (
    <div className="flex flex-col gap-8">
      <ul className="flex flex-col">
        {items.map((item) => (
          <li
            key={item.product.id}
            className="flex flex-col gap-4 border-b border-border py-6"
          >
            <div className="flex items-center justify-between gap-4">
              <Link
                href={`/products/${item.product.slug}`}
                className="flex items-center gap-4"
              >
                <ProductImage
                  name={item.product.name}
                  imageUrl={item.product.image_url}
                />
                <span className="flex flex-col gap-1">
                  <span className="font-heading text-2xl text-foreground">
                    {item.product.name}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {item.product.size_label}
                  </span>
                </span>
              </Link>
              <span className="text-sm text-foreground">
                {formatMajorAmount(item.product.price * item.quantity, "usd")}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <form action={setQuantity}>
                <input type="hidden" name="productId" value={item.product.id} />
                <input
                  type="hidden"
                  name="quantity"
                  value={item.quantity - 1}
                />
                <Button
                  type="submit"
                  variant="outline"
                  size="icon"
                  disabled={item.quantity <= 1}
                  aria-label={`Decrease ${item.product.name}`}
                >
                  <Minus data-icon="inline-start" />
                </Button>
              </form>
              <span className="min-w-6 text-center text-sm">{item.quantity}</span>
              <form action={setQuantity}>
                <input type="hidden" name="productId" value={item.product.id} />
                <input
                  type="hidden"
                  name="quantity"
                  value={item.quantity + 1}
                />
                <Button
                  type="submit"
                  variant="outline"
                  size="icon"
                  disabled={item.quantity >= MAX_QUANTITY}
                  aria-label={`Increase ${item.product.name}`}
                >
                  <Plus data-icon="inline-start" />
                </Button>
              </form>
              <form action={removeFromCart}>
                <input type="hidden" name="productId" value={item.product.id} />
                <Button type="submit" variant="ghost">
                  Remove
                </Button>
              </form>
            </div>
          </li>
        ))}
      </ul>
      <div className="flex flex-col items-start gap-4">
        <p className="font-heading text-2xl text-foreground">
          {formatMajorAmount(total, "usd")}
        </p>
        <form action="/api/checkout" method="post">
          <Button type="submit" size="lg">
            Checkout
          </Button>
        </form>
        <p className="max-w-[36rem] text-sm leading-relaxed text-muted-foreground">
          Stripe collects the shipping address and the payment. The order is
          saved after Stripe confirms it.
        </p>
      </div>
    </div>
  )
}
