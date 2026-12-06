"use client"

import Link from "next/link"
import { MenuIcon } from "lucide-react"
import { aboutLink, menuColumns } from "@/components/layout/nav-links"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

export function MobileNav() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="min-h-11 min-w-11 md:hidden"
          aria-label="Open menu"
        >
          <MenuIcon />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Asal Glow</SheetTitle>
        </SheetHeader>
        <nav className="flex flex-col gap-6 px-4 pb-6" aria-label="Shop">
          {menuColumns.map((column) => (
            <div key={column.label} className="flex flex-col">
              <p className="px-2 py-2 text-sm font-medium">{column.label}</p>
              {column.links.map((link) => (
                <SheetClose asChild key={link.href}>
                  <Link
                    href={link.href}
                    className="flex min-h-11 items-center rounded-lg px-2 text-sm hover:bg-muted"
                  >
                    {link.label}
                  </Link>
                </SheetClose>
              ))}
            </div>
          ))}
          <SheetClose asChild>
            <Link
              href={aboutLink.href}
              className="flex min-h-11 items-center rounded-lg px-2 text-sm font-medium hover:bg-muted"
            >
              {aboutLink.label}
            </Link>
          </SheetClose>
        </nav>
      </SheetContent>
    </Sheet>
  )
}
