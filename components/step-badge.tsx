import { Badge } from "@/components/ui/badge"
import type { ProductStep } from "@/features/catalog/types"

const labels: Record<ProductStep, string> = {
  cleanse: "Cleanse",
  treat: "Treat",
  moisturize: "Moisturize",
}

export function StepBadge({ step }: { step: ProductStep }) {
  return <Badge variant="secondary">{labels[step]}</Badge>
}