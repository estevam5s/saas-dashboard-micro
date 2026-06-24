"use client"

import { useEffect, useState, useCallback } from "react"
import Link from "next/link"
import { useAuth, authFetch } from "@/contexts/auth-context"
import { AreaChart, Area, BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts"
import { Plus, Trash2, X, Loader2, TrendingUp, Users, Percent, DollarSign, Target, Lock, BarChart3, Pencil, ChevronDown } from "lucide-react"

const brl = (cents: number) => (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 0 })

type Board = { id: string; name: string; currency: string; color: string }
type Entry = { id: string; period_date: string; mrr: number; active_customers: number; new_customers: number; churned_customers: number; churned_mrr: number; expansion_mrr: number; marketing_spend: number }
type Kpis = { mrr: number; arr: number; active_customers: number; arpu: number; mrr_growth: number; customer_growth: number; revenue_churn: number; customer_churn: number; ltv: number; cac: number; ltv_cac: number; net_new_mrr: number }

export default function DashboardPage() {
  const { sub, isAdmin } = useAuth()
  const [boards, setBoards] = useState<Board[]>([])
  const [activeBoard, setActiveBoard] = useState<Board | null>(null)
  const [data, setData] = useState<{ entries: Entry[]; kpis: Kpis; series: any[]; metrics_level: string } | null>(null)
  const [loading, setLoading] = useState(true)
  const [showEntry, setShowEntry] = useState(false)
  const [editEntry, setEditEntry] = useState<Entry | null>(null)
  const [showBoard, setShowBoard] = useState(false)
  const [boardErr, setBoardErr] = useState<string | null>(null)

  const limits: any = sub?.limits || {}
  const maxBoards = isAdmin ? -1 : (limits.boards ?? 1)
  const metricsLevel = isAdmin ? "advanced" : (limits.metrics || "basic")

  const loadBoards = useCallback(async () => {
    const r = await authFetch("/api/boards")
    if (r.ok) {
      const bs = (await r.json()).boards || []
      setBoards(bs)
      setActiveBoard((cur) => cur || bs[0] || null)
    }
    setLoading(false)
  }, [])
  useEffect(() => { loadBoards() }, [loadBoards])

  const loadMetrics = useCallback(async (boardId: string) => {
    const r = await authFetch(`/api/metrics?board=${boardId}`)
    if (r.ok) setData(await r.json())
  }, [])
  useEffect(() => { if (activeBoard) loadMetrics(activeBoard.id) }, [activeBoard, loadMetrics])

  async function createBoard(name: string) {
    setBoardErr(null)
    const r = await authFetch("/api/boards", { method: "POST", body: JSON.stringify({ name }) })
    const d = await r.json()
    if (!r.ok) { setBoardErr(d.error || "Erro"); return }
    setShowBoard(false)
    await loadBoards()
    setActiveBoard(d.board)
  }

  async function deleteBoard(id: string) {
    if (!confirm("Excluir este painel e todas as métricas? Não pode ser desfeito.")) return
    await authFetch(`/api/boards?id=${id}`, { method: "DELETE" })
    setActiveBoard(null); setData(null)
    loadBoards()
  }

  if (loading) return <div className="grid place-items-center py-20"><Loader2 className="size-6 text-brand animate-spin" /></div>

  if (boards.length === 0) {
    return (
      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="mt-16 text-center">
          <div className="size-16 rounded-2xl bg-brand/15 grid place-items-center mx-auto"><BarChart3 className="size-8 text-brand-light" /></div>
          <h2 className="mt-5 text-xl font-semibold text-white">Crie seu primeiro painel</h2>
          <p className="mt-2 text-sm text-slate-500 max-w-md mx-auto">Um painel representa um produto SaaS que você quer acompanhar. Adicione métricas mensais e veja seus KPIs calculados.</p>
          <button onClick={() => setShowBoard(true)} className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-brand hover:bg-brand-dark text-white text-sm font-medium"><Plus className="size-4" /> Criar painel</button>
        </div>
        {showBoard && <BoardModal error={boardErr} onClose={() => setShowBoard(false)} onCreate={createBoard} />}
      </div>
    )
  }

  const kpis = data?.kpis
  const advanced = metricsLevel === "advanced"
  const full = metricsLevel === "full" || advanced

  return (
    <div className="max-w-6xl mx-auto px-6 py-8">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <BoardSelector boards={boards} active={activeBoard} onSelect={setActiveBoard} />
          <button onClick={() => { if (maxBoards !== -1 && boards.length >= maxBoards) { alert(`Limite de painéis do plano atingido (${maxBoards}). Faça upgrade.`) } else setShowBoard(true) }}
            className="p-2 rounded-lg border border-white/10 hover:bg-white/5 text-slate-300" title="Novo painel"><Plus className="size-4" /></button>
        </div>
        <div className="flex items-center gap-2">
          {activeBoard && <button onClick={() => deleteBoard(activeBoard.id)} className="p-2 rounded-lg border border-white/10 hover:bg-white/5 text-slate-400 hover:text-red-400" title="Excluir painel"><Trash2 className="size-4" /></button>}
          <button onClick={() => { setEditEntry(null); setShowEntry(true) }} className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-brand hover:bg-brand-dark text-white text-sm font-medium"><Plus className="size-4" /> Adicionar métricas</button>
        </div>
      </div>

      {!data ? (
        <div className="grid place-items-center py-20"><Loader2 className="size-6 text-brand animate-spin" /></div>
      ) : data.entries.length === 0 ? (
        <div className="mt-16 text-center">
          <p className="text-slate-400">Nenhuma métrica ainda neste painel.</p>
          <button onClick={() => setShowEntry(true)} className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-brand hover:bg-brand-dark text-white text-sm font-medium"><Plus className="size-4" /> Adicionar primeiro período</button>
        </div>
      ) : (
        <>
          {/* KPI cards */}
          <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Kpi label="MRR" value={brl(kpis!.mrr)} delta={kpis!.mrr_growth} icon={TrendingUp} />
            <Kpi label="ARR" value={brl(kpis!.arr)} icon={DollarSign} />
            <Kpi label="Clientes ativos" value={String(kpis!.active_customers)} delta={kpis!.customer_growth} icon={Users} />
            <Kpi label="Novos (último mês)" value={String(data.entries[data.entries.length - 1]?.new_customers ?? 0)} icon={Plus} />
          </div>

          {full && (
            <div className="mt-4 grid grid-cols-2 lg:grid-cols-4 gap-4">
              <Kpi label="ARPU" value={brl(kpis!.arpu)} icon={Users} />
              <Kpi label="Churn de receita" value={`${kpis!.revenue_churn}%`} icon={Percent} bad={kpis!.revenue_churn > 5} />
              <Kpi label="Churn de clientes" value={`${kpis!.customer_churn}%`} icon={Percent} bad={kpis!.customer_churn > 5} />
              {advanced ? <Kpi label="LTV" value={brl(kpis!.ltv)} icon={Target} /> : <LockedKpi label="LTV" />}
            </div>
          )}

          {advanced && (
            <div className="mt-4 grid grid-cols-2 lg:grid-cols-4 gap-4">
              <Kpi label="CAC" value={brl(kpis!.cac)} icon={Target} />
              <Kpi label="LTV / CAC" value={kpis!.ltv_cac ? `${kpis!.ltv_cac}x` : "—"} icon={TrendingUp} good={kpis!.ltv_cac >= 3} />
              <Kpi label="Net new MRR" value={brl(kpis!.net_new_mrr)} icon={DollarSign} />
              <Kpi label="Expansão (último)" value={brl(data.entries[data.entries.length - 1]?.expansion_mrr ?? 0)} icon={TrendingUp} />
            </div>
          )}

          {/* charts */}
          <div className="mt-6 grid lg:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-white/8 bg-white/[0.02] p-6">
              <h3 className="text-sm font-semibold text-white mb-4">Evolução do MRR</h3>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.series}>
                    <defs><linearGradient id="gm" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#10b981" stopOpacity={0.4} /><stop offset="100%" stopColor="#10b981" stopOpacity={0} /></linearGradient></defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="date" axisLine={false} tickLine={false} />
                    <YAxis axisLine={false} tickLine={false} width={40} />
                    <Tooltip contentStyle={{ background: "#0c1512", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12 }} formatter={(v: any) => [`R$ ${v}`, "MRR"]} />
                    <Area type="monotone" dataKey="mrr" stroke="#10b981" strokeWidth={2} fill="url(#gm)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="rounded-2xl border border-white/8 bg-white/[0.02] p-6">
              <h3 className="text-sm font-semibold text-white mb-4">Clientes (novos vs. cancelados)</h3>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.series}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="date" axisLine={false} tickLine={false} />
                    <YAxis axisLine={false} tickLine={false} width={30} />
                    <Tooltip contentStyle={{ background: "#0c1512", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12 }} />
                    <Bar dataKey="new_customers" name="Novos" fill="#10b981" radius={[3, 3, 0, 0]} />
                    <Bar dataKey="churned" name="Cancelados" fill="#ef4444" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {!advanced && (
            <div className="mt-6 rounded-2xl border border-brand/20 bg-brand/[0.05] p-6 flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-start gap-3">
                <Lock className="size-5 text-brand-light shrink-0 mt-0.5" />
                <div><p className="text-white font-medium">Desbloqueie LTV, CAC e cohorts</p><p className="text-sm text-slate-400">O plano Pro calcula métricas avançadas e histórico ilimitado.</p></div>
              </div>
              <Link href="/app/billing" className="px-4 py-2 rounded-lg bg-brand hover:bg-brand-dark text-white text-sm font-medium">Fazer upgrade</Link>
            </div>
          )}

          {/* entries table */}
          <div className="mt-6 rounded-2xl border border-white/8 bg-white/[0.02] overflow-hidden">
            <div className="px-5 py-4 border-b border-white/5"><h3 className="text-sm font-semibold text-white">Histórico de métricas</h3></div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-xs text-slate-500 bg-white/[0.02]">
                  <tr>{["Período", "MRR", "Clientes", "Novos", "Cancelados", ""].map((h) => <th key={h} className="px-5 py-3 font-medium">{h}</th>)}</tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {[...data.entries].reverse().map((e) => (
                    <tr key={e.id} className="text-slate-300">
                      <td className="px-5 py-3">{e.period_date}</td>
                      <td className="px-5 py-3">{brl(e.mrr)}</td>
                      <td className="px-5 py-3">{e.active_customers}</td>
                      <td className="px-5 py-3 text-emerald-400">+{e.new_customers}</td>
                      <td className="px-5 py-3 text-red-400">−{e.churned_customers}</td>
                      <td className="px-5 py-3 text-right"><button onClick={() => { setEditEntry(e); setShowEntry(true) }} className="p-1.5 rounded hover:bg-white/5 text-slate-400 hover:text-white"><Pencil className="size-3.5" /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {showEntry && activeBoard && <EntryModal board={activeBoard} entry={editEntry} onClose={() => setShowEntry(false)} onSaved={() => { setShowEntry(false); loadMetrics(activeBoard.id) }} />}
      {showBoard && <BoardModal error={boardErr} onClose={() => setShowBoard(false)} onCreate={createBoard} />}
    </div>
  )
}

function BoardSelector({ boards, active, onSelect }: { boards: Board[]; active: Board | null; onSelect: (b: Board) => void }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white text-sm font-medium">
        <BarChart3 className="size-4 text-brand-light" /> {active?.name || "Selecionar"} <ChevronDown className="size-4 text-slate-500" />
      </button>
      {open && (
        <div className="absolute z-20 mt-1 w-56 rounded-lg border border-white/10 bg-[#0c1512] py-1 shadow-xl" onMouseLeave={() => setOpen(false)}>
          {boards.map((b) => (
            <button key={b.id} onClick={() => { onSelect(b); setOpen(false) }} className={`w-full text-left px-3 py-2 text-sm hover:bg-white/5 ${active?.id === b.id ? "text-brand-light" : "text-slate-300"}`}>{b.name}</button>
          ))}
        </div>
      )}
    </div>
  )
}

function Kpi({ label, value, delta, icon: Icon, good, bad }: { label: string; value: string; delta?: number; icon: any; good?: boolean; bad?: boolean }) {
  return (
    <div className="rounded-2xl border border-white/8 bg-white/[0.02] p-5">
      <div className="flex items-center justify-between"><span className="text-xs text-slate-500">{label}</span><Icon className={`size-4 ${bad ? "text-red-400" : good ? "text-emerald-400" : "text-brand-light"}`} /></div>
      <p className="mt-2 text-2xl font-bold text-white">{value}</p>
      {delta !== undefined && <p className={`text-xs mt-1 ${delta >= 0 ? "text-emerald-400" : "text-red-400"}`}>{delta >= 0 ? "+" : ""}{delta}% vs. anterior</p>}
    </div>
  )
}

function LockedKpi({ label }: { label: string }) {
  return (
    <div className="rounded-2xl border border-white/8 bg-white/[0.02] p-5 relative">
      <div className="flex items-center justify-between"><span className="text-xs text-slate-500">{label}</span><Lock className="size-4 text-slate-600" /></div>
      <p className="mt-2 text-2xl font-bold text-slate-700">•••</p>
      <Link href="/app/billing" className="text-xs text-brand-light mt-1 inline-block">Plano Pro</Link>
    </div>
  )
}

function BoardModal({ error, onClose, onCreate }: { error: string | null; onClose: () => void; onCreate: (name: string) => void }) {
  const [name, setName] = useState("")
  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm grid place-items-center p-4" onClick={onClose}>
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0c1512] p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4"><h2 className="text-lg font-semibold text-white">Novo painel</h2><button onClick={onClose} className="text-slate-400 hover:text-white"><X className="size-5" /></button></div>
        {error && <p className="mb-3 text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">{error}</p>}
        <label className="block"><span className="text-xs text-slate-400 mb-1.5 block">Nome do produto SaaS</span>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex.: Meu App" className="inp" autoFocus /></label>
        <div className="mt-5 flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2.5 rounded-lg border border-white/10 text-slate-300 hover:bg-white/5 text-sm">Cancelar</button>
          <button onClick={() => name.trim() && onCreate(name.trim())} className="px-5 py-2.5 rounded-lg bg-brand hover:bg-brand-dark text-white text-sm font-medium">Criar painel</button>
        </div>
      </div>
    </div>
  )
}

function EntryModal({ board, entry, onClose, onSaved }: { board: Board; entry: Entry | null; onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState({
    period_date: entry?.period_date || new Date().toISOString().slice(0, 10),
    mrr: entry ? entry.mrr / 100 : 0,
    active_customers: entry?.active_customers || 0,
    new_customers: entry?.new_customers || 0,
    churned_customers: entry?.churned_customers || 0,
    churned_mrr: entry ? entry.churned_mrr / 100 : 0,
    expansion_mrr: entry ? entry.expansion_mrr / 100 : 0,
    marketing_spend: entry ? entry.marketing_spend / 100 : 0,
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const set = (k: string, v: any) => setForm({ ...form, [k]: v })

  async function save() {
    setError(null); setSaving(true)
    const r = await authFetch("/api/metrics", { method: "POST", body: JSON.stringify({
      board_id: board.id, period_date: form.period_date,
      mrr: Math.round(form.mrr * 100), active_customers: Number(form.active_customers),
      new_customers: Number(form.new_customers), churned_customers: Number(form.churned_customers),
      churned_mrr: Math.round(form.churned_mrr * 100), expansion_mrr: Math.round(form.expansion_mrr * 100),
      marketing_spend: Math.round(form.marketing_spend * 100),
    }) })
    const d = await r.json(); setSaving(false)
    if (!r.ok) { setError(d.error || "Erro ao salvar."); return }
    onSaved()
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm grid place-items-center p-4" onClick={onClose}>
      <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-white/10 bg-[#0c1512] p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5"><h2 className="text-lg font-semibold text-white">{entry ? "Editar período" : "Adicionar métricas"}</h2><button onClick={onClose} className="text-slate-400 hover:text-white"><X className="size-5" /></button></div>
        {error && <p className="mb-4 text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">{error}</p>}
        <div className="grid grid-cols-2 gap-3">
          <F label="Mês de referência"><input type="date" value={form.period_date} onChange={(e) => set("period_date", e.target.value)} className="inp" /></F>
          <F label="MRR (R$)"><input type="number" value={form.mrr} onChange={(e) => set("mrr", e.target.value)} className="inp" /></F>
          <F label="Clientes ativos"><input type="number" value={form.active_customers} onChange={(e) => set("active_customers", e.target.value)} className="inp" /></F>
          <F label="Novos clientes"><input type="number" value={form.new_customers} onChange={(e) => set("new_customers", e.target.value)} className="inp" /></F>
          <F label="Clientes cancelados"><input type="number" value={form.churned_customers} onChange={(e) => set("churned_customers", e.target.value)} className="inp" /></F>
          <F label="Receita perdida (R$)"><input type="number" value={form.churned_mrr} onChange={(e) => set("churned_mrr", e.target.value)} className="inp" /></F>
          <F label="Expansão / upsell (R$)"><input type="number" value={form.expansion_mrr} onChange={(e) => set("expansion_mrr", e.target.value)} className="inp" /></F>
          <F label="Gasto marketing (R$)"><input type="number" value={form.marketing_spend} onChange={(e) => set("marketing_spend", e.target.value)} className="inp" /></F>
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2.5 rounded-lg border border-white/10 text-slate-300 hover:bg-white/5 text-sm">Cancelar</button>
          <button onClick={save} disabled={saving} className="px-5 py-2.5 rounded-lg bg-brand hover:bg-brand-dark text-white text-sm font-medium flex items-center gap-2 disabled:opacity-60">{saving && <Loader2 className="size-4 animate-spin" />}Salvar</button>
        </div>
      </div>
    </div>
  )
}

function F({ label, children }: { label: string; children: React.ReactNode }) {
  return (<label className="block"><span className="text-xs text-slate-400 mb-1.5 block">{label}</span>{children}</label>)
}
