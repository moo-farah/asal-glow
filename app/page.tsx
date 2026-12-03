import { Suspense } from "react"
import { createClient } from "@/utils/supabase/server"

export default function Page() {
  return (
    <Suspense fallback={<pre className="p-6 text-sm">Loading...</pre>}>
      <Products />
    </Suspense>
  )
}

async function Products() {
  const supabase = await createClient()
  const { data, error } = await supabase.from("products").select("*").limit(5)

  return (
    <pre className="p-6 text-sm">
      {error ? `ERROR: ${error.message}` : JSON.stringify(data, null, 2)}
    </pre>
  )
}
