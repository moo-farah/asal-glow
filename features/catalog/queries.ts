import { createPublicClient } from "@/utils/supabase/public"
import type { Product, ProductStep } from "./types"

function parsePrice(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value
  }
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value)
    return Number.isFinite(parsed) ? parsed : null
  }
  return null
}

function rowToProduct(row: Record<string, unknown>): Product | null {
  const id = typeof row.id === "number" ? row.id : Number(row.id)
  const price = parsePrice(row.price)
  const step = row.step as ProductStep
  if (!Number.isFinite(id) || price == null || price <= 0) {
    return null
  }
  if (step !== "cleanse" && step !== "treat" && step !== "moisturize") {
    return null
  }
  if (typeof row.name !== "string" || typeof row.slug !== "string") {
    return null
  }

  return {
    id,
    name: row.name,
    slug: row.slug,
    description: typeof row.description === "string" ? row.description : null,
    price,
    image_url: typeof row.image_url === "string" ? row.image_url : null,
    step,
    is_published: row.is_published === true,
  }
}

export async function listPublishedProducts(): Promise<Product[]> {
  const supabase = createPublicClient()
  const { data, error } = await supabase
    .from("products")
    .select(
      "id, name, slug, description, price, image_url, step, is_published"
    )
    .eq("is_published", true)
    .order("sort_order", { ascending: true })

  if (error) {
    console.error("listPublishedProducts", error.message)
    return []
  }

  return (data ?? []).flatMap((row) => {
    const product = rowToProduct(row as Record<string, unknown>)
    return product ? [product] : []
  })
}

export async function getProductsByIds(ids: number[]): Promise<Product[]> {
  if (ids.length === 0) {
    return []
  }

  const supabase = createPublicClient()
  const { data, error } = await supabase
    .from("products")
    .select(
      "id, name, slug, description, price, image_url, step, is_published"
    )
    .in("id", ids)
    .eq("is_published", true)

  if (error) {
    console.error("getProductsByIds", error.message)
    return []
  }

  return (data ?? []).flatMap((row) => {
    const product = rowToProduct(row as Record<string, unknown>)
    return product ? [product] : []
  })
}