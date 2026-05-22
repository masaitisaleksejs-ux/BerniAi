import type { Metadata, Viewport } from "next"
import "./globals.css"
import { Toaster } from "@/components/ui/toaster"

export const metadata: Metadata = {
  title: "Bērns.AI — Pirmsskolas pedagoga asistents",
  description: "AI vadīta platforma pirmsskolas pedagogiem novērojumu vadībai, bērnu attīstības analīzei un ziņojumu ģenerēšanai.",
  keywords: ["pirmsskola", "pedagogs", "AI", "bērnu attīstība", "Latvija"],
  authors: [{ name: "Bērns.AI" }],
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#7c6af7",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="lv">
      <body className="antialiased min-h-screen bg-[#fef9f5]">
        {children}
        <Toaster />
      </body>
    </html>
  )
}
