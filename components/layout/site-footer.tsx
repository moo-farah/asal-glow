import Link from "next/link"
import { shopLinks } from "@/components/layout/nav-links"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"

export function SiteFooter() {
  return (
    <footer className="mt-auto">
      <Separator />
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-6 py-8 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          Asal Glow. Honey for skin.
        </p>
        <nav className="flex items-center gap-2">
          {shopLinks.map((link) => (
            <Button key={link.href} variant="link" asChild>
              <Link href={link.href}>{link.label}</Link>
            </Button>
          ))}
        </nav>
      </div>
    </footer>
  )
}
