import { addToCartAction } from "@/features/cart/actions"
import { Button } from "@/components/ui/button"

export async function AddToCartButton({ productId }: { productId: number }) {
  return (
    <form action={addToCartAction.bind(null, productId)}>
      <Button type="submit">Add to cart</Button>
    </form>
  )
}