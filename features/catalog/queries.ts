import { cacheLife, cacheTag } from "next/cache"
import { createPublicClient } from "@/utils/supabase/public"
import { categories, type Category, type Product } from "@/features/catalog/types"

type ProductRow = {
  id: number
  slug: string
  name: string
  description: string | null
  price: number | string
  size_label: string
  category: string
  how_to_use: string[] | null
  image_url: string | null
}

function isCategory(value: string): value is Category {
  return categories.some((category) => category === value)
}

function toProduct(row: ProductRow): Product | null {
  if (!isCategory(row.category)) {
    return null
  }

  const steps = (row.how_to_use ?? []).filter(
    (step) => typeof step === "string" && step.length > 0
  )

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description,
    price: Number(row.price),
    size_label: row.size_label,
    category: row.category,
    how_to_use: steps,
    image_url: row.image_url,
  }
}

export async function getProducts() {
  "use cache"
  cacheLife("minutes")
  cacheTag("products")

  const supabase = createPublicClient()
  const { data, error } = await supabase
    .from("products")
    .select(
      "id, slug, name, description, price, size_label, category, how_to_use, image_url"
    )
    .eq("published", true)
    .order("id", { ascending: true })

  if (error) {
    throw new Error(error.message)
  }

  return (data ?? []).flatMap((row) => {
    const product = toProduct(row)
    return product ? [product] : []
  })
}

export async function getProductBySlug(slug: string) {
  const products = await getProducts()
  return products.find((product) => product.slug === slug) ?? null
}

export async function getProductById(id: number) {
  const products = await getProducts()
  return products.find((product) => product.id === id) ?? null
}

export async function getProductsByIds(ids: number[]) {
  const wanted = new Set(ids)
  const products = await getProducts()
  return products.filter((product) => wanted.has(product.id))
}
