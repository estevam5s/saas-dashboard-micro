import "./globals.css"
import ChatWidgetMount from "@/components/ChatWidgetMount";
import { ScrollFX } from "@/components/scroll-fx";
import { CookieConsent } from "@/components/cookie-consent";
import { Inter } from "next/font/google"
import type React from "react"
import type { Metadata } from "next"
import { AuthProvider } from "@/contexts/auth-context"
import { createAdminClient } from "@/lib/supabase"

const inter = Inter({ subsets: ["latin"] })

const SITE = "https://saas-dashboard-micro.vercel.app"
const DESC = "Acompanhe MRR, ARR, churn, LTV, CAC e crescimento do seu SaaS num único painel, em português — calculados automaticamente. Comece grátis."
export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: "SaaSBoard — Painel de métricas de SaaS (MRR, churn, crescimento)", template: "%s · SaaSBoard" },
  description: DESC,
  keywords: ["métricas de saas", "MRR", "ARR", "churn", "LTV", "CAC", "painel de saas", "dashboard de assinaturas"],
  manifest: "/manifest.webmanifest",
  openGraph: { type: "website", locale: "pt_BR", url: SITE, siteName: "SaaSBoard", title: "SaaSBoard — Painel de métricas de SaaS", description: DESC, images: [{ url: `${SITE}/icon.png`, width: 1200, height: 630, alt: "SaaSBoard" }] },
  twitter: { card: "summary_large_image", title: "SaaSBoard — Painel de métricas de SaaS", description: DESC, images: [`${SITE}/icon.png`] },
  robots: { index: true, follow: true },
}

async function brandCss(): Promise<string> {
  try {
    if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return ""
    const { data } = await createAdminClient().from("brand_settings").select("*").eq("id", 1).maybeSingle()
    if (!data) return ""
    const v: string[] = []
    const map: Record<string, string> = { logo_site_px: "--logo-site", logo_login_px: "--logo-login", logo_dashboard_px: "--logo-dashboard", logo_admin_px: "--logo-admin", favicon_px: "--favicon-size" }
    for (const [col, cssvar] of Object.entries(map)) if ((data as any)[col]) v.push(`${cssvar}:${(data as any)[col]}px`)
    return v.length ? `:root{${v.join(";")}}` : ""
  } catch { return "" }
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const css = await brandCss()
  return (
    <html lang="pt-BR" className="dark">
      {css && <head><style dangerouslySetInnerHTML={{ __html: css }} /></head>}
      <body className={inter.className}><ScrollFX />
        <AuthProvider>{children}</AuthProvider>
      <ChatWidgetMount appName="SaaSBoard" accent="#6366f1" /><CookieConsent /></body>
    </html>
  )
}
