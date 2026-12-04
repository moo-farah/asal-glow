import { Suspense } from "react"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { formatMajorAmount } from "@/lib/money"
import { CHECKOUT_CURRENCY } from "@/lib/stripe"
import { createClient } from "@/utils/supabase/server"

const checkoutErrors: Record<string, string> = {
  missing_product: "That product is no longer available.",
  invalid_price: "This product does not have a price we can charge.",
  checkout_failed: "Checkout could not start. Please try again.",
}

export default function Page({
  searchParams,
}: {
  searchParams: Promise<{ checkout_error?: string }>
}) {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-6 py-10">
      <header className="flex flex-col gap-2">
        <p className="text-sm text-muted-foreground">Shop</p>
        <h1 className="text-3xl font-medium tracking-tight">Asal Glow</h1>
        <p className="max-w-xl text-sm text-muted-foreground">
          Pay once with Stripe Checkout. Your order is confirmed after the
          payment succeeds.
        </p>
      </header>
      <Suspense fallback={<p className="text-sm text-muted-foreground">Loading products…</p>}>
        <Shop searchParams={searchParams} />
      </Suspense>
    </main>
  )
}

async function Shop({
  searchParams,
}: {
  searchParams: Promise<{ checkout_error?: string }>
}) {
  const [{ checkout_error: checkoutError }, supabase] = await Promise.all([
    searchParams,
    createClient(),
  ])
  const { data, error } = await supabase
    .from("products")
    .select("id, name, description, price, image_url")
    .order("id")

  const message = checkoutError ? checkoutErrors[checkoutError] : null

  return (
    <div className="flex flex-col gap-6">
      {message ? (
        <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {message}
        </p>
      ) : null}
      {error ? (
        <p className="text-sm text-destructive">Could not load products: {error.message}</p>
      ) : null}
      {!error && data?.length === 0 ? (
        <p className="text-sm text-muted-foreground">No products yet.</p>
      ) : null}
      <ul className="grid gap-4 sm:grid-cols-2">
        {data?.map((product) => (
          <li key={product.id}>
            <Card className="h-full">
              <CardHeader>
                <CardTitle>{product.name}</CardTitle>
                {product.description ? (
                  <CardDescription>{product.description}</CardDescription>
                ) : null}
              </CardHeader>
              <CardContent>
                <p className="text-lg font-medium">
                  {formatMajorAmount(Number(product.price), CHECKOUT_CURRENCY)}
                </p>
              </CardContent>
              <CardFooter>
                <form action="/api/checkout" method="post">
                  <input type="hidden" name="productId" value={product.id} />
                  <Button type="submit">Checkout</Button>
                </form>
              </CardFooter>
            </Card>
          </li>
        ))}
      </ul>
    </div>
  )
}
