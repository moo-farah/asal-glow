export type ProductStep = "cleanse" | "treat" | "moisturize"

export type Product = {
  id: number
  name: string
  slug: string
  description: string | null
  price: number
  image_url: string | null
  step: ProductStep
  is_published: boolean
}