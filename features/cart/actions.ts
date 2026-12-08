"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { getProductById } from "@/features/catalog/queries"
import {
  MAX_QUANTITY,
  readCart,
  writeCart,
  type CartLine,
} from "@/features/cart/store"

function replaceLine(
  lines: CartLine[],
  productId: number,
  quantity: number
) {
  if (quantity < 1) {
    return lines.filter((line) => line.productId !== productId)
  }

  const nextQuantity = Math.min(quantity, MAX_QUANTITY)
  const exists = lines.some((line) => line.productId === productId)
  if (!exists) {
    return [...lines, { productId, quantity: nextQuantity }]
  }

  return lines.map((line) =>
    line.productId === productId ? { ...line, quantity: nextQuantity } : line
  )
}

export async function addToCart(formData: FormData) {
  const productId = Number(formData.get("productId"))
  if (!Number.isInteger(productId) || productId < 1) {
    return
  }

  const product = await getProductById(productId)
  if (!product) {
    return
  }

  const lines = await readCart()
  const current = lines.find((line) => line.productId === productId)
  await writeCart(
    replaceLine(lines, productId, (current?.quantity ?? 0) + 1)
  )
  revalidatePath("/", "layout")
  redirect("/cart")
}

export async function setQuantity(formData: FormData) {
  const productId = Number(formData.get("productId"))
  const quantity = Number(formData.get("quantity"))
  if (!Number.isInteger(productId) || productId < 1) {
    return
  }
  if (!Number.isInteger(quantity)) {
    return
  }

  const lines = await readCart()
  await writeCart(replaceLine(lines, productId, quantity))
  revalidatePath("/", "layout")
}

export async function removeFromCart(formData: FormData) {
  const productId = Number(formData.get("productId"))
  if (!Number.isInteger(productId) || productId < 1) {
    return
  }

  const lines = await readCart()
  await writeCart(lines.filter((line) => line.productId !== productId))
  revalidatePath("/", "layout")
}

export async function clearCart() {
  await writeCart([])
  revalidatePath("/", "layout")
}
