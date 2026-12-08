"use client"

import { useEffect } from "react"
import { clearCart } from "@/features/cart/actions"

export function ClearCart() {
  useEffect(() => {
    void clearCart()
  }, [])

  return null
}
