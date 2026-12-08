import Link from "next/link"

export default function ProductNotFound() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 px-6 py-16">
      <h1 className="font-heading text-4xl text-foreground">
        That product is not in the range.
      </h1>
      <Link
        href="/products"
        className="text-sm text-foreground underline underline-offset-4"
      >
        See the products
      </Link>
    </main>
  )
}
