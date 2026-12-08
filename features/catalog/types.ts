export const categories = ["cleanse", "treat", "moisturize", "mask"] as const

export type Category = (typeof categories)[number]

export const categoryLabel: Record<Category, string> = {
  cleanse: "Cleanse",
  treat: "Treat",
  moisturize: "Moisturize",
  mask: "Mask",
}

export type Product = {
  id: number
  slug: string
  name: string
  description: string | null
  price: number
  size_label: string
  category: Category
  how_to_use: string[]
  image_url: string | null
}
