import Link from "next/link"

export default function CancelPage() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-4 px-6 py-16">
      <h1 className="text-3xl font-medium tracking-tight">Checkout canceled</h1>
      <p className="text-sm text-muted-foreground">
        No payment was taken. You can return to the shop and try again.
      </p>
      <Link href="/" className="text-sm underline underline-offset-4">
        Back to the shop
      </Link>
    </main>
  )
}
