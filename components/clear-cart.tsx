import { clearCart } from "@/features/cart/store"

export async function ClearCart() {
  await clearCart()
  return null
}