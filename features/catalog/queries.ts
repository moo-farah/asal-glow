import { createClient } from "@/utils/supabase/server"
import type { Product } from "@/features/catalog/types"

type ProductRow = {
  id: number
  name: string
  description: string | null
  price: number | string
  image_url: string | null
}

function toProduct(row: ProductRow): Product {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    price: Number(row.price),
    image_url: row.image_url,
  }
}

export async function getProducts() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("products")
    .select("id, name, description, price, image_url")
    .order("id", { ascending: true })

  if (error) {
    throw new Error(error.message)
  }

  return (data ?? []).map((row) => toProduct(row))
}

export async function getProduct(id: number) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("products")
    .select("id, name, description, price, image_url")
    .eq("id", id)
    .maybeSingle()

  if (error) {
    throw new Error(error.message)
  }

  return data ? toProduct(data) : null
}
