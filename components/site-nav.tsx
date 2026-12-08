"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { MenuIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from "@/components/ui/navigation-menu"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

export function SiteNav({ count }: { count: number }) {
  const pathname = usePathname()
  const productsActive =
    pathname === "/products" || pathname.startsWith("/products/")
  const cartActive = pathname === "/cart"
  const cartLabel = count > 0 ? `Cart ${count}` : "Cart"

  return (
    <>
      <NavigationMenu viewport={false} className="hidden max-w-none flex-none md:flex">
        <NavigationMenuList className="gap-1">
          <NavigationMenuItem>
            <NavigationMenuLink asChild active={productsActive}>
              <Link href="/products">Products</Link>
            </NavigationMenuLink>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuLink asChild active={cartActive}>
              <Link href="/cart">{cartLabel}</Link>
            </NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>

      <Sheet>
        <SheetTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            aria-label="Open menu"
          >
            <MenuIcon data-icon="inline-start" />
          </Button>
        </SheetTrigger>
        <SheetContent side="right">
          <SheetHeader>
            <SheetTitle>Menu</SheetTitle>
            <SheetDescription>The range and the cart.</SheetDescription>
          </SheetHeader>
          <NavigationMenu
            viewport={false}
            className="w-full max-w-none flex-none flex-col items-stretch justify-start px-2"
          >
            <NavigationMenuList className="w-full flex-none flex-col items-stretch justify-start gap-1">
              <NavigationMenuItem className="w-full">
                <SheetClose asChild>
                  <NavigationMenuLink
                    asChild
                    active={productsActive}
                    className="h-11 w-full justify-start px-3"
                  >
                    <Link href="/products">Products</Link>
                  </NavigationMenuLink>
                </SheetClose>
              </NavigationMenuItem>
              <NavigationMenuItem className="w-full">
                <SheetClose asChild>
                  <NavigationMenuLink
                    asChild
                    active={cartActive}
                    className="h-11 w-full justify-start px-3"
                  >
                    <Link href="/cart">{cartLabel}</Link>
                  </NavigationMenuLink>
                </SheetClose>
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>
        </SheetContent>
      </Sheet>
    </>
  )
}
