import { cookies } from "next/headers"
import type { CartLine } from "./types"

const CART_COOKIE = "asal-cart"
const MAX_QUANTITY = 99

function parseCart(raw: string | undefined): CartLine[] {
  if (!raw) {
    return []
  }
  try {
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) {
      return []
    }
    return parsed.flatMap((line): CartLine[] => {
      if (
        line &&
        typeof line === "object" &&
        typeof (line as CartLine).productId === "number" &&
        typeof (line as CartLine).quantity === "number"
      ) {
        const productId = (line as CartLine).productId
        const quantity = Math.min(
          MAX_QUANTITY,
          Math.max(1, Math.floor((line as CartLine).quantity))
        )
        if (Number.isFinite(productId) && productId > 0) {
          return [{ productId, quantity }]
        }
      }
      return []
    })
  } catch {
    return []
  }
}

async function writeCart(lines: CartLine[]) {
  const store = await cookies()
  store.set(CART_COOKIE, JSON.stringify(lines), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  })
}

export async function readCart(): Promise<CartLine[]> {
  const store = await cookies()
  return parseCart(store.get(CART_COOKIE)?.value)
}

export async function addToCart(productId: number, quantity = 1) {
  if (!Number.isFinite(productId) || productId < 1) {
    return
  }
  const qty = Math.min(MAX_QUANTITY, Math.max(1, Math.floor(quantity)))
  const cart = await readCart()
  const existing = cart.find((line) => line.productId === productId)
  if (existing) {
    existing.quantity = Math.min(MAX_QUANTITY, existing.quantity + qty)
  } else {
    cart.push({ productId, quantity: qty })
  }
  await writeCart(cart)
}

export async function clearCart() {
  const store = await cookies()
  store.delete(CART_COOKIE)
}