import Link from "next/link"
import { aboutLink, menuColumns } from "@/components/layout/nav-links"
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu"

export function DesktopNav() {
  return (
    <NavigationMenu viewport={false} className="hidden max-w-none flex-none justify-start md:flex">
      <NavigationMenuList className="justify-start">
        <NavigationMenuItem>
          <NavigationMenuTrigger>Shop</NavigationMenuTrigger>
          <NavigationMenuContent className="z-50 p-6 md:w-[min(44rem,calc(100vw-3rem))] md:overflow-visible">
            <div className="grid grid-cols-3 items-start gap-8">
              {menuColumns.map((column) => (
                <div key={column.label} className="flex flex-col">
                  <p className="px-2 py-2 text-sm font-medium">{column.label}</p>
                  <ul className="flex flex-col">
                    {column.links.map((link) => (
                      <li key={link.href}>
                        <NavigationMenuLink asChild>
                          <Link href={link.href}>{link.label}</Link>
                        </NavigationMenuLink>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink asChild>
            <Link href={aboutLink.href}>{aboutLink.label}</Link>
          </NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  )
}
