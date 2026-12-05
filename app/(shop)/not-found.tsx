import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function ShopNotFound() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-4 px-6 py-16">
      <h1 className="text-3xl font-medium tracking-tight">Product not found</h1>
      <p className="text-sm text-muted-foreground">
        That product is not in the shop.
      </p>
      <Button asChild>
        <Link href="/shop">Back to the shop</Link>
      </Button>
    </main>
  )
}
