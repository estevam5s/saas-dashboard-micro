"use client"

import { useEffect, useState } from "react"
import { useRouter, usePathname } from "next/navigation"
import Link from "next/link"
import { useAuth } from "@/contexts/auth-context"
import { isAdminEmail, hasValidProof } from "@/lib/tfa";
import { BarChart3, LayoutGrid, CreditCard, Shield, LogOut, Loader2, Menu, X, Megaphone, Home, PanelLeft, PanelLeftClose } from "lucide-react"

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, isAdmin, sub, signOut } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)

  useEffect(() => { try { setCollapsed(localStorage.getItem("saasboard-sidebar-collapsed") === "1") } catch {} }, [])
  const toggleCollapsed = () => setCollapsed((p) => { const n = !p; try { localStorage.setItem("saasboard-sidebar-collapsed", n ? "1" : "0") } catch {} ; return n })

  useEffect(() => {
    if (!loading && !user) router.replace("/login?next=" + encodeURIComponent(pathname))
  }, [loading, user, router, pathname])

    const needs2fa = !!user && isAdminEmail(user.email) && !hasValidProof();
  if (typeof window !== "undefined" && needs2fa && !window.location.pathname.startsWith("/2fa")) window.location.href = `/2fa?email=${encodeURIComponent(user!.email || "")}&redirect=${encodeURIComponent(window.location.pathname)}`;
if (loading || !user || needs2fa) {
    return <div className="min-h-screen bg-[#0a0e0d] grid place-items-center"><Loader2 className="size-6 text-brand animate-spin" /></div>
  }

  const nav = [
    { href: "/app", label: "Painéis", icon: LayoutGrid },
    { href: "/app/billing", label: "Planos e cobrança", icon: CreditCard },
    ...(isAdmin ? [
      { href: "/app/admin/campanhas", label: "Campanhas", icon: Megaphone },
      { href: "/app/admin", label: "Admin", icon: Shield },
    ] : []),
  ]

  const planLabel = sub?.trial_active ? "Teste Pro" : (sub?.plan?.name || "Inicial")

  const rowCls = (active: boolean) =>
    `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${collapsed ? "lg:justify-center lg:gap-0 lg:px-0" : ""} ${active ? "bg-brand/15 text-white" : "text-slate-400 hover:text-white hover:bg-white/5"}`

  return (
    <div className="min-h-screen bg-[#0a0e0d] text-slate-200 flex">
      <aside className={`fixed lg:static inset-y-0 left-0 z-50 ${collapsed ? "w-64 lg:w-16" : "w-64"} bg-[#0b1210] border-r border-white/5 flex flex-col transition-all ${open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
        <div className={`h-16 flex items-center border-b border-white/5 ${collapsed ? "lg:justify-center lg:px-0 justify-between px-5" : "justify-between px-5"}`}>
          <Link href="/" className="flex items-center gap-2 text-white font-bold">
            <img src="/brand-logo.png" alt="SaaSBoard" className="size-8 rounded-lg object-contain shrink-0" /> {!collapsed && "SaaSBoard"}
          </Link>
          <button onClick={toggleCollapsed} title={collapsed ? "Mostrar rotas" : "Esconder rotas"} aria-label={collapsed ? "Mostrar rotas" : "Esconder rotas"} className={`hidden lg:flex text-slate-400 hover:text-white ${collapsed ? "lg:hidden" : ""}`}><PanelLeftClose className="size-5" /></button>
          <button onClick={() => setOpen(false)} className="lg:hidden text-slate-400"><X className="size-5" /></button>
        </div>
        {collapsed && (
          <button onClick={toggleCollapsed} title="Mostrar rotas" aria-label="Mostrar rotas" className="mx-auto mt-2 hidden size-9 place-items-center rounded-lg text-slate-400 hover:bg-white/5 hover:text-white lg:grid"><PanelLeft className="size-5" /></button>
        )}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto overscroll-contain">
          {nav.map((n) => {
            const active = pathname === n.href
            return (
              <Link key={n.href} href={n.href} onClick={() => setOpen(false)} title={collapsed ? n.label : undefined} className={rowCls(active)}>
                <n.icon className="size-[18px] shrink-0" /> {!collapsed && n.label}
              </Link>
            )
          })}
        </nav>
        <div className="p-3 border-t border-white/5 space-y-1">
          {!collapsed && (
            <div className="px-3 py-2 rounded-lg bg-white/[0.03] mb-1">
              <p className="text-xs text-slate-500 truncate">{user.email}</p>
              <p className="text-xs text-brand-light font-medium mt-0.5">Plano: {planLabel}</p>
            </div>
          )}
          <Link href="/" title={collapsed ? "Voltar ao site" : undefined} className={rowCls(false)}>
            <Home className="size-[18px] shrink-0" /> {!collapsed && "Voltar ao site"}
          </Link>
          <button onClick={() => { signOut(); router.push("/") }} title={collapsed ? "Sair" : undefined} className={`w-full ${rowCls(false)}`}>
            <LogOut className="size-[18px] shrink-0" /> {!collapsed && "Sair"}
          </button>
        </div>
      </aside>

      {open && <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setOpen(false)} />}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="lg:hidden h-16 flex items-center gap-3 px-5 border-b border-white/5">
          <button onClick={() => setOpen(true)} className="text-slate-300"><Menu className="size-6" /></button>
          <span className="font-bold text-white">SaaSBoard</span>
        </header>
        <main className="flex-1 min-h-0 overflow-y-auto">{children}</main>
      </div>
    </div>
  )
}
