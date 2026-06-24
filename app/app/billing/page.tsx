"use client"

import { useEffect, useState, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { useAuth, authFetch } from "@/contexts/auth-context"
import { PlanCards, CycleToggle, FALLBACK_PLANS, Plan } from "@/components/plan-cards"
import { CheckCircle2, CreditCard, Loader2, ShieldCheck } from "lucide-react"

function BillingInner() {
  const { sub, reload } = useAuth()
  const params = useSearchParams()
  const [plans, setPlans] = useState<Plan[]>(FALLBACK_PLANS)
  const [cycle, setCycle] = useState<"month" | "year">("month")
  const [busy, setBusy] = useState<string | null>(null)
  const [portalLoading, setPortalLoading] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)

  useEffect(() => {
    authFetch("/api/plans").then((r) => r.json()).then((d) => { if (d.plans?.length) setPlans(d.plans) }).catch(() => {})
    if (params.get("success")) { setNotice("Assinatura confirmada! Obrigado."); reload() }
    if (params.get("canceled")) setNotice("Checkout cancelado.")
  }, [params, reload])

  async function subscribe(slug: string) {
    if (slug === "inicial") return
    setBusy(slug)
    try {
      const r = await authFetch("/api/checkout", { method: "POST", body: JSON.stringify({ slug, cycle }) })
      const d = await r.json()
      if (d.url) window.location.href = d.url
      else { setNotice(d.error || "Erro ao iniciar checkout."); setBusy(null) }
    } catch { setNotice("Falha de conexão."); setBusy(null) }
  }

  async function openPortal() {
    setPortalLoading(true)
    try {
      const r = await authFetch("/api/portal", { method: "POST" })
      const d = await r.json()
      if (d.url) window.location.href = d.url
      else setNotice(d.error || "Abra uma assinatura primeiro.")
    } catch { setNotice("Falha de conexão.") } finally { setPortalLoading(false) }
  }

  const currentSlug = sub?.subscription?.plan_slug || "inicial"
  const isPaid = currentSlug !== "inicial" && sub?.subscription?.status && ["active", "trialing"].includes(sub.subscription.status)
  const refundUntil = sub?.subscription?.refund_eligible_until

  return (
    <div className="max-w-6xl mx-auto px-6 py-8">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Planos e cobrança</h1>
          <p className="text-sm text-slate-500 mt-1">
            {sub?.trial_active ? "Você está no teste gratuito com acesso ao nível Pro." : `Plano atual: ${sub?.plan?.name || "Inicial"}.`}
          </p>
        </div>
        {isPaid && (
          <button onClick={openPortal} disabled={portalLoading} className="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-white/10 hover:bg-white/5 text-white text-sm font-medium transition">
            {portalLoading ? <Loader2 className="size-4 animate-spin" /> : <CreditCard className="size-4" />} Gerenciar assinatura
          </button>
        )}
      </div>

      {notice && <div className="mt-5 rounded-lg border border-brand/30 bg-brand/10 px-4 py-3 text-sm text-brand-light flex items-center gap-2"><CheckCircle2 className="size-4" /> {notice}</div>}

      {refundUntil && new Date(refundUntil) > new Date() && (
        <div className="mt-5 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300 flex items-center gap-2">
          <ShieldCheck className="size-4" /> Garantia de reembolso ativa até {new Date(refundUntil).toLocaleDateString("pt-BR")}.
        </div>
      )}

      <div className="mt-8 flex justify-center"><CycleToggle cycle={cycle} setCycle={setCycle} /></div>
      <div className="mt-10">
        <PlanCards plans={plans} cycle={cycle} currentSlug={currentSlug} onSelect={subscribe} busy={busy}
          ctaLabel={(p) => (p.slug === "inicial" ? "Grátis" : currentSlug === p.slug ? "Plano atual" : "Assinar")} />
      </div>
      <p className="mt-8 text-center text-xs text-slate-600">Pagamento seguro via Stripe · Garantia de reembolso de 7 dias · Sem cobrança por armazenamento</p>
    </div>
  )
}

export default function BillingPage() {
  return <Suspense fallback={<div className="grid place-items-center py-20"><Loader2 className="size-6 text-brand animate-spin" /></div>}><BillingInner /></Suspense>
}
