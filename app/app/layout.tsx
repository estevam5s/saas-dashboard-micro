"use client"

import { useEffect, useState } from "react"
import { useRouter, usePathname } from "next/navigation"
import Link from "next/link"
import { useAuth } from "@/contexts/auth-context"
import { BarChart3, LayoutGrid, CreditCard, Shield, LogOut, Loader2, Menu, X } from "lucide-react"

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, isAdmin, sub, signOut } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!loading && !user) router.replace("/login?next=" + encodeURIComponent(pathname))
  }, [loading, user, router, pathname])

  if (loading || !user) {
    return <div className="min-h-screen bg-[#0a0e0d] grid place-items-center"><Loader2 className="size-6 text-brand animate-spin" /></div>
  }

  const nav = [
    { href: "/app", label: "Painéis", icon: LayoutGrid },
    { href: "/app/billing", label: "Planos e cobrança", icon: CreditCard },
    ...(isAdmin ? [{ href: "/app/admin", label: "Admin", icon: Shield }] : []),
  ]

  const planLabel = sub?.trial_active ? "Teste Pro" : (sub?.plan?.name || "Inicial")

  return (
    <div className="min-h-screen bg-[#0a0e0d] text-slate-200 flex">
      <aside className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-[#0b1210] border-r border-white/5 flex flex-col transition-transform ${open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
        <div className="h-16 flex items-center justify-between px-5 border-b border-white/5">
          <Link href="/" className="flex items-center gap-2 text-white font-bold">
            <div className="size-8 rounded-lg bg-brand grid place-items-center"><BarChart3 className="size-5" /></div> SaaSBoard
          </Link>
          <button onClick={() => setOpen(false)} className="lg:hidden text-slate-400"><X className="size-5" /></button>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {nav.map((n) => {
            const active = pathname === n.href
            return (
              <Link key={n.href} href={n.href} onClick={() => setOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition ${active ? "bg-brand/15 text-white" : "text-slate-400 hover:text-white hover:bg-white/5"}`}>
                <n.icon className="size-[18px]" /> {n.label}
              </Link>
            )
          })}
        </nav>
        <div className="p-3 border-t border-white/5">
          <div className="px-3 py-2 rounded-lg bg-white/[0.03] mb-2">
            <p className="text-xs text-slate-500 truncate">{user.email}</p>
            <p className="text-xs text-brand-light font-medium mt-0.5">Plano: {planLabel}</p>
          </div>
          <button onClick={() => { signOut(); router.push("/") }} className="flex w-full items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-slate-400 hover:text-white hover:bg-white/5 transition">
            <LogOut className="size-[18px]" /> Sair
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
