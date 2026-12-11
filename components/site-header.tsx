"use client"

import Link from "next/link"
import { MenuIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

const links = [
  { href: "/", label: "Shop" },
  { href: "/cart", label: "Cart" },
]

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-1">
      {links.map((link) => (
        <Button
          key={link.href}
          variant="ghost"
          asChild
          className="justify-start sm:justify-center"
        >
          <Link href={link.href} onClick={onNavigate}>
            {link.label}
          </Link>
        </Button>
      ))}
    </nav>
  )
}

export function SiteHeader() {
  return (
    <header className="border-b border-border">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-6 py-4">
        <Link
          href="/"
          className="font-heading text-lg text-foreground hover:text-foreground/80"
        >
          Asal Glow
        </Link>
        <div className="hidden sm:block">
          <NavLinks />
        </div>
        <Sheet>
          <SheetTrigger asChild>
            <Button
              variant="outline"
              size="icon"
              className="sm:hidden"
              aria-label="Open menu"
            >
              <MenuIcon />
            </Button>
          </SheetTrigger>
          <SheetContent side="right">
            <SheetTitle className="sr-only">Menu</SheetTitle>
            <div className="flex flex-col gap-4 pt-4">
              <NavLinks />
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  )
}