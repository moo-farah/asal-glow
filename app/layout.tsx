import { Literata, Syne } from "next/font/google"
import type { Metadata } from "next"
import { Toaster } from "@/components/ui/sonner"
import { SiteHeader } from "@/components/site-header"
import "./globals.css"

const literata = Literata({
  subsets: ["latin"],
  variable: "--font-literata",
})

const syne = Syne({
  subsets: ["latin"],
  variable: "--font-syne",
})

export const metadata: Metadata = {
  title: {
    default: "Asal Glow",
    template: "%s · Asal Glow",
  },
  description:
    "Honey skincare. A short range for cleansing, treating, and moisturizing.",
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${literata.variable} ${syne.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <SiteHeader />
        {children}
        <Toaster />
      </body>
    </html>
  )
}
