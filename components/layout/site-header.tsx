import Link from "next/link"
import { ShoppingBagIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DesktopNav } from "@/components/layout/desktop-nav"
import { MobileNav } from "@/components/layout/mobile-nav"

export function SiteHeader() {
  return (
    <header className="border-b border-border">
      <div className="mx-auto flex h-14 w-full max-w-5xl items-center gap-4 px-6">
        <Link href="/" className="text-sm font-medium">
          Asal Glow
        </Link>
        <DesktopNav />
        <div className="ml-auto flex items-center gap-1">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/shop" aria-label="Shop">
              <ShoppingBagIcon />
            </Link>
          </Button>
          <MobileNav />
        </div>
      </div>
    </header>
  )
}
