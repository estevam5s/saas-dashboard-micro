"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth, authFetch } from "@/contexts/auth-context"
import {
  Megaphone, Loader2, Plus, ExternalLink, DollarSign, Target, TrendingUp,
  Sparkles, CheckCircle2, Circle, PauseCircle, Archive, Copy, RefreshCw,
} from "lucide-react"

type Saas = {
  slug: string; name: string; category: string | null; vercel_url: string | null
  stripe_account: string | null; supabase_ref: string | null; billing_model: string | null
  utmify_configured: boolean; utmify_webhook_id: string | null; meta_account_id: string | null
  default_daily_budget_cents: number; status: string
}
type Campaign = {
  id: string; saas_slug: string | null; name: string; platform: string; objective: string
  status: string; meta_campaign_id: string | null; destination_url: string | null
  utm_params: string | null; daily_budget_cents: number; total_spend_cents: number
  impressions: number; clicks: number; results: number; revenue_cents: number
  currency: string; created_by: string; last_synced_at: string | null; notes: string | null
}

const brl = (c: number) => (c / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })

const STATUS: Record<string, { label: string; cls: string; icon: any }> = {
  rascunho: { label: "Rascunho", cls: "bg-slate-500/15 text-slate-300", icon: Circle },
  pendente: { label: "Pendente (Claude)", cls: "bg-amber-500/15 text-amber-300", icon: Sparkles },
  pausada: { label: "Pausada", cls: "bg-orange-500/15 text-orange-300", icon: PauseCircle },
  ativa: { label: "Ativa", cls: "bg-emerald-500/15 text-emerald-300", icon: CheckCircle2 },
  arquivada: { label: "Arquivada", cls: "bg-white/5 text-slate-500", icon: Archive },
}

export default function CampanhasPage() {
  const { isAdmin, loading } = useAuth()
  const router = useRouter()
  const [saas, setSaas] = useState<Saas[]>([])
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [totals, setTotals] = useState({ spend: 0, revenue: 0, results: 0, budget: 0 })
  const [utmTemplate, setUtmTemplate] = useState("")
  const [busy, setBusy] = useState(true)
  const [creating, setCreating] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => { if (!loading && !isAdmin) router.replace("/app") }, [loading, isAdmin, router])

  async function load() {
    const [s, c] = await Promise.all([
      authFetch("/api/saas").then((r) => r.json()),
      authFetch("/api/campaigns").then((r) => r.json()),
    ])
    setSaas(s.saas || [])
    setCampaigns(c.campaigns || [])
    setTotals(c.totals || { spend: 0, revenue: 0, results: 0, budget: 0 })
    setUtmTemplate(c.utm_template || "")
    setBusy(false)
  }
  useEffect(() => { if (isAdmin) load() }, [isAdmin])

  const byS = useMemo(() => {
    const m: Record<string, Campaign[]> = {}
    for (const c of campaigns) { const k = c.saas_slug || "—"; (m[k] ||= []).push(c) }
    return m
  }, [campaigns])

  async function createDraft(slug: string) {
    setCreating(slug)
    const r = await authFetch("/api/campaigns", { method: "POST", body: JSON.stringify({ saas_slug: slug }) })
    setCreating(null)
    if (r.ok) load()
  }
  async function setStatus(id: string, status: string) {
    const r = await authFetch("/api/campaigns", { method: "PATCH", body: JSON.stringify({ id, status }) })
    if (r.ok) load()
  }

  if (loading || !isAdmin) return <div className="grid place-items-center py-20"><Loader2 className="size-6 text-brand animate-spin" /></div>

  const roas = totals.spend > 0 ? (totals.revenue / totals.spend) : 0
  const cards = [
    { label: "Gasto total", value: brl(totals.spend), icon: DollarSign },
    { label: "Receita atribuída", value: brl(totals.revenue), icon: TrendingUp },
    { label: "Resultados (leads)", value: totals.results, icon: Target },
    { label: "ROAS", value: roas ? `${roas.toFixed(2)}x` : "—", icon: Sparkles },
  ]

  return (
    <div className="max-w-6xl mx-auto px-6 py-8">
      <div className="flex items-center gap-2">
        <Megaphone className="size-6 text-brand-light" />
        <h1 className="text-2xl font-bold text-white">Gerenciamento de Campanhas</h1>
      </div>
      <p className="text-sm text-slate-500 mt-1">
        Campanhas Meta + rastreamento UTMify de cada SaaS do portfólio. O Claude cria e otimiza —
        <span className="text-slate-400"> nada é publicado sem sua aprovação.</span>
      </p>

      {/* Totais */}
      <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => (
          <div key={c.label} className="rounded-2xl border border-white/8 bg-white/[0.02] p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-500">{c.label}</span>
              <c.icon className="size-4 text-brand-light" />
            </div>
            <p className="mt-3 text-2xl font-bold text-white">{busy ? "—" : c.value}</p>
          </div>
        ))}
      </div>

      {/* Como funciona / UTM */}
      <div className="mt-6 rounded-2xl border border-brand/20 bg-brand/[0.04] p-5">
        <div className="flex items-start gap-3">
          <Sparkles className="size-5 text-brand-light mt-0.5 shrink-0" />
          <div className="min-w-0">
            <p className="text-sm font-medium text-white">Automação Claude</p>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Diga ao Claude <code className="text-brand-light">“sobe campanha para &lt;SaaS&gt;”</code> (skill
              <code className="text-brand-light"> meta-utmify-campaigns</code>). Ele configura a UTMify (script + webhook Stripe),
              cria a campanha Meta em <b>rascunho</b> (Leads → Site, com os UTMs abaixo), registra aqui e sincroniza o gasto.
              Publicar exige sua confirmação.
            </p>
            {utmTemplate && (
              <div className="mt-3 flex items-center gap-2">
                <code className="text-[11px] text-slate-400 bg-black/30 rounded px-2 py-1 truncate flex-1">{utmTemplate}</code>
                <button onClick={() => { navigator.clipboard.writeText(utmTemplate); setCopied(true); setTimeout(() => setCopied(false), 1500) }}
                  className="shrink-0 flex items-center gap-1.5 text-xs text-slate-300 hover:text-white bg-white/5 rounded px-2 py-1">
                  {copied ? <CheckCircle2 className="size-3.5 text-brand-light" /> : <Copy className="size-3.5" />} UTM
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Lista de SaaS integrados + campanhas */}
      <div className="mt-8 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-white">SaaS integrados ({saas.length})</h2>
        <button onClick={load} className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white">
          <RefreshCw className="size-3.5" /> Atualizar
        </button>
      </div>

      <div className="mt-3 space-y-3">
        {busy && <div className="grid place-items-center py-10"><Loader2 className="size-5 text-brand animate-spin" /></div>}
        {!busy && saas.map((s) => {
          const cs = byS[s.slug] || []
          const spent = cs.reduce((a, c) => a + (c.total_spend_cents || 0), 0)
          return (
            <div key={s.slug} className="rounded-2xl border border-white/8 bg-white/[0.02] overflow-hidden">
              <div className="p-4 flex flex-wrap items-center gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-white truncate">{s.name}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/5 text-slate-400">{s.category || "—"}</span>
                    {s.utmify_configured
                      ? <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300">UTMify ✓</span>
                      : <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-500/15 text-slate-400">UTMify —</span>}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-slate-500">
                    {s.vercel_url && <a href={s.vercel_url} target="_blank" rel="noreferrer" className="flex items-center gap-1 hover:text-brand-light">{s.vercel_url.replace("https://", "")}<ExternalLink className="size-3" /></a>}
                    {s.stripe_account && <span>Stripe: {s.stripe_account}</span>}
                    {s.supabase_ref && <span>Supabase: {s.supabase_ref}</span>}
                    <span>{s.billing_model}</span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-500">{cs.length} campanha{cs.length === 1 ? "" : "s"}</p>
                  <p className="text-sm font-semibold text-white">{brl(spent)}</p>
                </div>
                <button onClick={() => createDraft(s.slug)} disabled={creating === s.slug}
                  className="flex items-center gap-1.5 text-xs font-medium bg-brand/15 hover:bg-brand/25 text-brand-light rounded-lg px-3 py-2 disabled:opacity-50">
                  {creating === s.slug ? <Loader2 className="size-3.5 animate-spin" /> : <Plus className="size-3.5" />} Rascunho
                </button>
              </div>

              {cs.length > 0 && (
                <div className="border-t border-white/5 divide-y divide-white/5">
                  {cs.map((c) => {
                    const st = STATUS[c.status] || STATUS.rascunho
                    const St = st.icon
                    return (
                      <div key={c.id} className="px-4 py-3 flex flex-wrap items-center gap-3 text-sm">
                        <St className="size-4 text-slate-400 shrink-0" />
                        <div className="min-w-0 flex-1">
                          <p className="text-slate-200 truncate">{c.name}</p>
                          <p className="text-[11px] text-slate-500">{c.objective} · {c.destination_url?.replace("https://", "")} {c.meta_campaign_id ? `· id ${c.meta_campaign_id}` : "· sem id (rascunho)"}</p>
                        </div>
                        <span className={`text-[10px] px-2 py-0.5 rounded ${st.cls}`}>{st.label}</span>
                        <div className="text-right text-xs">
                          <p className="text-slate-500">orçam./dia {brl(c.daily_budget_cents)}</p>
                          <p className="text-white font-medium">gasto {brl(c.total_spend_cents)}</p>
                        </div>
                        <div className="text-right text-xs">
                          <p className="text-slate-500">{c.results} leads</p>
                          <p className="text-emerald-300">{brl(c.revenue_cents)}</p>
                        </div>
                        <select value={c.status} onChange={(e) => setStatus(c.id, e.target.value)}
                          className="text-xs bg-white/5 border border-white/10 rounded px-2 py-1 text-slate-300">
                          <option value="rascunho">Rascunho</option>
                          <option value="pendente">Pendente</option>
                          <option value="pausada">Pausada</option>
                          <option value="ativa">Ativa</option>
                          <option value="arquivada">Arquivada</option>
                        </select>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
