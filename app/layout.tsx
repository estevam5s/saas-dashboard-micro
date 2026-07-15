import "./globals.css"
import ChatWidgetMount from "@/components/ChatWidgetMount";
import { ScrollFX } from "@/components/scroll-fx";
import { Inter } from "next/font/google"
import type React from "react"
import { AuthProvider } from "@/contexts/auth-context"

const inter = Inter({ subsets: ["latin"] })

export const metadata = {
  title: "SaaSBoard — Painel de métricas de SaaS (MRR, churn, crescimento)",
  description:
    "Acompanhe MRR, ARR, churn, LTV e crescimento do seu SaaS num único painel, em português. Comece grátis.",
  metadataBase: new URL("https://saas-dashboard-micro.vercel.app"),
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className="dark">
      <body className={inter.className}><ScrollFX />
        <AuthProvider>{children}</AuthProvider>
      <ChatWidgetMount appName="SaaSBoard" accent="#6366f1" /></body>
    </html>
  )
}
