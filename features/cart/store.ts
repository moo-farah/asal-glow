import { cookies } from "next/headers"

export const CART_COOKIE = "asal_cart"
export const MAX_QUANTITY = 6

export type CartLine = {
  productId: number
  quantity: number
}

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 60 * 60 * 24 * 30,
}

export function parseCart(raw: string | undefined): CartLine[] {
  if (!raw) {
    return []
  }

  try {
    const data: unknown = JSON.parse(raw)
    if (!Array.isArray(data)) {
      return []
    }

    const lines: CartLine[] = []
    for (const entry of data) {
      if (!entry || typeof entry !== "object") {
        continue
      }

      const productId = Number(
        "productId" in entry ? entry.productId : undefined
      )
      const quantity = Number("quantity" in entry ? entry.quantity : undefined)
      if (!Number.isInteger(productId) || productId < 1) {
        continue
      }
      if (!Number.isInteger(quantity) || quantity < 1) {
        continue
      }

      lines.push({
        productId,
        quantity: Math.min(quantity, MAX_QUANTITY),
      })
    }

    return lines.slice(0, 20)
  } catch {
    return []
  }
}

export async function readCart() {
  const store = await cookies()
  return parseCart(store.get(CART_COOKIE)?.value)
}

export async function writeCart(lines: CartLine[]) {
  const store = await cookies()
  store.set(CART_COOKIE, JSON.stringify(lines), cookieOptions)
}

export async function getCartCount() {
  const lines = await readCart()
  return lines.reduce((total, line) => total + line.quantity, 0)
}
