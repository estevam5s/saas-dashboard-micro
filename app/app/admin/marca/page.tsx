"use client"
import { useEffect, useState } from "react"
import { useAuth, authFetch } from "@/contexts/auth-context"
const LOGOS = [
  { key: "logo_site_px", label: "Logo do site", hint: "Cabeçalho / navbar" },
  { key: "logo_login_px", label: "Logo de login/registro", hint: "Telas de acesso" },
  { key: "logo_dashboard_px", label: "Logo do dashboard", hint: "Painel do usuário" },
  { key: "logo_admin_px", label: "Logo do admin", hint: "Painel administrativo" },
  { key: "logo_stripe_px", label: "Logo dos produtos Stripe", hint: "Checkout / faturas" },
  { key: "favicon_px", label: "Favicon", hint: "Ícone ao lado da URL" },
]
const INFO = [
  { key: "company_name", label: "Nome da empresa", ph: "SaaSBoard" },
  { key: "company_email", label: "E-mail de contato", ph: "contato@empresa.com" },
  { key: "company_phone", label: "Telefone", ph: "(00) 00000-0000" },
  { key: "company_address", label: "Endereço", ph: "Rua, nº, cidade/UF" },
  { key: "company_cnpj", label: "CNPJ", ph: "00.000.000/0001-00" },
]
export default function MarcaPage() {
  const { isAdmin, loading } = useAuth()
  const [form, setForm] = useState<Record<string, any>>({})
  const [ready, setReady] = useState(false)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState("")
  useEffect(() => { if (loading) return; if (!isAdmin) { setReady(true); return }
    authFetch("/api/admin/brand").then((r) => r.json()).then((d) => setForm(d.settings || {})).finally(() => setReady(true))
  }, [loading, isAdmin])
  const save = async () => { setSaving(true); setMsg("")
    const r = await authFetch("/api/admin/brand", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) })
    setSaving(false); setMsg(r.ok ? "Salvo com sucesso ✓" : "Erro ao salvar")
  }
  const set = (k: string, v: any) => setForm((f) => ({ ...f, [k]: v }))
  if (loading || !ready) return <div className="p-6 text-slate-400">Carregando…</div>
  if (!isAdmin) return <div className="p-6 text-slate-400">Acesso restrito ao administrador.</div>
  return (
    <div className="mx-auto max-w-3xl p-6 text-slate-200">
      <h1 className="text-2xl font-bold text-white">Personalização da marca</h1>
      <p className="mt-1 text-sm text-slate-400">Ajuste os tamanhos das logos e as informações institucionais exibidas no site.</p>
      <h2 className="mt-8 mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">Tamanhos das logos (px)</h2>
      <div className="grid gap-4 sm:grid-cols-2">{LOGOS.map((l) => (
        <label key={l.key} className="rounded-xl border border-white/8 bg-white/[0.02] p-4"><div className="flex items-center justify-between"><span className="text-sm font-medium text-white">{l.label}</span><input type="number" min={8} max={512} value={form[l.key] ?? ""} onChange={(e) => set(l.key, e.target.value)} className="w-20 rounded-lg border border-white/10 bg-[#060d17] px-2 py-1 text-right text-sm" /></div><p className="mt-1 text-xs text-slate-500">{l.hint}</p></label>
      ))}</div>
      <h2 className="mt-8 mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">Informações institucionais</h2>
      <div className="grid gap-4 sm:grid-cols-2">{INFO.map((i) => (
        <label key={i.key} className="flex flex-col gap-1"><span className="text-xs font-medium text-slate-400">{i.label}</span><input type="text" placeholder={i.ph} value={form[i.key] ?? ""} onChange={(e) => set(i.key, e.target.value)} className="rounded-lg border border-white/8 bg-white/[0.02] px-3 py-2 text-sm" /></label>
      ))}</div>
      <div className="mt-8 flex items-center gap-3"><button onClick={save} disabled={saving} className="rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark disabled:opacity-60">{saving ? "Salvando…" : "Salvar alterações"}</button>{msg && <span className="text-sm text-slate-400">{msg}</span>}</div>
    </div>
  )
}
