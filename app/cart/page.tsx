import Link from "next/link"
import { Suspense } from "react"
import { formatMajorAmount } from "@/lib/money"
import { getProductsByIds } from "@/features/catalog/queries"
import { readCart } from "@/features/cart/store"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"

export const instant = false

async function CartContents() {
  const cart = await readCart()
  const products = await getProductsByIds(cart.map((line) => line.productId))
  const byId = new Map(products.map((product) => [product.id, product]))

  const lines = cart.flatMap((line) => {
    const product = byId.get(line.productId)
    if (!product) {
      return []
    }
    return [{ line, product }]
  })

  const total = lines.reduce(
    (sum, { line, product }) => sum + product.price * line.quantity,
    0
  )

  if (lines.length === 0) {
    return (
      <>
        <Empty>
          <EmptyHeader>
            <EmptyTitle>Your cart is empty</EmptyTitle>
            <EmptyDescription>
              Add something from the shop to checkout.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
        <Button asChild variant="link" className="self-start">
          <Link href="/">Back to the shop</Link>
        </Button>
      </>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Items</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {lines.map(({ line, product }, index) => (
          <div key={product.id} className="flex flex-col gap-2">
            {index > 0 ? <Separator /> : null}
            <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
              <div>
                <p className="font-heading font-medium text-foreground">
                  {product.name}
                </p>
                <p className="text-sm text-muted-foreground">
                  Qty {line.quantity}
                </p>
              </div>
              <p className="font-heading text-foreground">
                {formatMajorAmount(product.price * line.quantity)}
              </p>
            </div>
          </div>
        ))}
      </CardContent>
      <CardFooter className="flex flex-col items-stretch gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-heading text-lg text-foreground">
          Total {formatMajorAmount(total)}
        </p>
        <form action="/api/checkout" method="post">
          <Button type="submit">Checkout</Button>
        </form>
      </CardFooter>
    </Card>
  )
}

export default function CartPage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-6 py-16">
      <h1 className="font-heading text-4xl text-foreground">Cart</h1>
      <Suspense
        fallback={
          <div className="flex flex-col gap-4">
            <Skeleton className="h-40 w-full rounded-xl" />
          </div>
        }
      >
        <CartContents />
      </Suspense>
    </main>
  )
}