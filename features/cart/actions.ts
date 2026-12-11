"use server"

import { revalidatePath } from "next/cache"
import { addToCart as addLine } from "./store"

export async function addToCartAction(productId: number) {
  await addLine(productId, 1)
  revalidatePath("/")
  revalidatePath("/cart")
}