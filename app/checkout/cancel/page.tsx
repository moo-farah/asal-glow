import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function CancelPage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 px-6 py-16">
      <h1 className="font-heading text-4xl text-foreground">Checkout canceled</h1>
      <p className="max-w-[36rem] leading-relaxed text-muted-foreground">
        No payment was taken. The cart is still here.
      </p>
      <Button asChild className="self-start">
        <Link href="/cart">Return to cart</Link>
      </Button>
    </main>
  )
}
