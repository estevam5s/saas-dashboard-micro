"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth, authFetch } from "@/contexts/auth-context"
import { Users, CreditCard, LayoutGrid, BarChart3, Loader2, Shield } from "lucide-react"

type Totals = { users: number; paid: number; events: number; boards: number; metrics: number }
type UserRow = { id: string; email: string; full_name: string | null; plan_slug: string | null; trial_ends_at: string | null; created_at: string; subscription: any }

export default function AdminPage() {
  const { isAdmin, loading } = useAuth()
  const router = useRouter()
  const [totals, setTotals] = useState<Totals | null>(null)
  const [byPlan, setByPlan] = useState<Record<string, number>>({})
  const [users, setUsers] = useState<UserRow[]>([])
  const [busy, setBusy] = useState(true)

  useEffect(() => { if (!loading && !isAdmin) router.replace("/app") }, [loading, isAdmin, router])

  useEffect(() => {
    if (!isAdmin) return
    Promise.all([
      authFetch("/api/admin?view=overview").then((r) => r.json()),
      authFetch("/api/admin?view=users").then((r) => r.json()),
    ]).then(([ov, us]) => {
      setTotals(ov.totals); setByPlan(ov.byPlan || {}); setUsers(us.users || [])
    }).finally(() => setBusy(false))
  }, [isAdmin])

  if (loading || !isAdmin) return <div className="grid place-items-center py-20"><Loader2 className="size-6 text-brand animate-spin" /></div>

  const cards = [
    { label: "Usuários", value: totals?.users, icon: Users },
    { label: "Assinantes pagos", value: totals?.paid, icon: CreditCard },
    { label: "Painéis", value: totals?.boards, icon: LayoutGrid },
    { label: "Registros de métricas", value: totals?.metrics, icon: BarChart3 },
  ]

  return (
    <div className="max-w-6xl mx-auto px-6 py-8">
      <div className="flex items-center gap-2">
        <Shield className="size-6 text-brand-light" />
        <h1 className="text-2xl font-bold text-white">Painel administrativo</h1>
      </div>
      <p className="text-sm text-slate-500 mt-1">Visão geral do SaaSBoard.</p>

      <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => (
          <div key={c.label} className="rounded-2xl border border-white/8 bg-white/[0.02] p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-500">{c.label}</span>
              <c.icon className="size-4 text-brand-light" />
            </div>
            <p className="mt-3 text-3xl font-bold text-white">{busy ? "—" : (c.value ?? 0)}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 rounded-2xl border border-white/8 bg-white/[0.02] p-5">
        <h2 className="text-sm font-semibold text-white">Assinantes por plano</h2>
        <div className="mt-3 flex flex-wrap gap-3">
          {Object.keys(byPlan).length === 0 && <span className="text-sm text-slate-600">Nenhum assinante pago ainda.</span>}
          {Object.entries(byPlan).map(([slug, n]) => (
            <span key={slug} className="px-3 py-1.5 rounded-lg bg-brand/10 text-brand-light text-sm capitalize">{slug}: <strong>{n}</strong></span>
          ))}
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-white/8 bg-white/[0.02] overflow-hidden">
        <div className="px-5 py-4 border-b border-white/5"><h2 className="text-sm font-semibold text-white">Usuários ({users.length})</h2></div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-slate-500 bg-white/[0.02]">
              <tr>
                <th className="px-5 py-3 font-medium">E-mail</th>
                <th className="px-5 py-3 font-medium">Nome</th>
                <th className="px-5 py-3 font-medium">Plano</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Criado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {users.map((u) => (
                <tr key={u.id} className="text-slate-300">
                  <td className="px-5 py-3">{u.email}</td>
                  <td className="px-5 py-3 text-slate-400">{u.full_name || "—"}</td>
                  <td className="px-5 py-3 capitalize">{u.subscription?.plan_slug || u.plan_slug || "inicial"}</td>
                  <td className="px-5 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${u.subscription?.status === "active" ? "bg-emerald-500/15 text-emerald-300" : u.subscription?.status === "trialing" ? "bg-brand/15 text-brand-light" : "bg-white/5 text-slate-500"}`}>
                      {u.subscription?.status || "—"}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-slate-500">{new Date(u.created_at).toLocaleDateString("pt-BR")}</td>
                </tr>
              ))}
              {!busy && users.length === 0 && <tr><td colSpan={5} className="px-5 py-8 text-center text-slate-600">Nenhum usuário.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
