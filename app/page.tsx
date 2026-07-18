"use client"

import Link from "next/link"
import { AreaChart, Area, ResponsiveContainer, XAxis, Tooltip } from "recharts"
import { BarChart3, TrendingUp, Users, Percent, Target, Code2, ArrowRight, Check, LineChart } from "lucide-react"
import { HomePricing } from "@/components/home-pricing"
import { NavAuth } from "@/components/nav-auth"
import { MobileMenu } from "@/components/mobile-menu"
import { SiteFooter } from "@/components/site-footer"
import { GradientBars } from "@/components/gradient-bars"
import { FeedbackWidget } from "@/components/feedback-widget"

const DEMO = [
  { date: "Jan", mrr: 4200 }, { date: "Fev", mrr: 5100 }, { date: "Mar", mrr: 6300 },
  { date: "Abr", mrr: 7800 }, { date: "Mai", mrr: 9400 }, { date: "Jun", mrr: 11800 },
]

const FEATURES = [
  { icon: TrendingUp, title: "MRR e ARR", desc: "Acompanhe sua receita recorrente mensal e anual com evolução período a período." },
  { icon: Percent, title: "Churn de receita e clientes", desc: "Saiba exatamente quanto você perde por mês e atue antes que vire tendência." },
  { icon: Users, title: "ARPU, LTV e CAC", desc: "Receita por cliente, valor de vida útil e custo de aquisição — automáticos." },
  { icon: LineChart, title: "Cohorts de retenção", desc: "Veja como cada safra de clientes se comporta ao longo do tempo (Pro)." },
  { icon: Target, title: "Metas e alertas", desc: "Defina metas por métrica e receba alertas quando algo sair do esperado." },
  { icon: Code2, title: "API de integração", desc: "Importe suas métricas automaticamente do seu sistema ou gateway." },
]

export default function Home() {
  return (
    <main className="min-h-screen bg-[#0a0e0d] text-slate-200">
      <header className="sticky top-0 z-40 border-b border-white/5 bg-[#0a0e0d]/85 backdrop-blur">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 text-white font-bold">
            <img src="/brand-logo.png" alt="SaaSBoard" className="size-8 rounded-lg object-contain" />
            SaaSBoard
          </div>
          <nav className="hidden md:flex items-center gap-7 text-sm text-slate-400">
            <a href="#recursos" className="hover:text-white transition">Recursos</a>
            <a href="#planos" className="hover:text-white transition">Planos</a>
          </nav>
          <div className="flex items-center gap-3">
            <div className="hidden md:flex md:items-center md:gap-3">
              <NavAuth />
            </div>
            <MobileMenu />
          </div>
        </div>
      </header>

      <section className="relative flex flex-col items-center overflow-hidden px-6 pt-20 pb-24">
        <GradientBars />
        <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-b from-[#0a0a12]/40 via-[#0a0a12]/70 to-[#0a0a12]" />
        <div className="relative z-10 mx-auto w-full max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs text-brand-light backdrop-blur-sm">
            <BarChart3 className="size-3.5" /> Painel de métricas de SaaS
          </span>
          <h1 className="mt-8 leading-tight tracking-tight text-white">
            <span className="block text-[clamp(1.75rem,6vw,3.5rem)] font-semibold">Saiba a saúde do seu SaaS</span>
            <span className="block font-serif text-[clamp(1.75rem,6vw,3.5rem)] italic text-brand-light">num só painel.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-lg text-slate-300">
            MRR, ARR, churn, LTV, CAC e crescimento — calculados automaticamente. Pare de montar planilhas e decida com dados.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/login?mode=signup" className="flex items-center justify-center gap-2 rounded-lg bg-brand px-6 py-3 font-medium text-white transition hover:bg-brand-dark">Começar grátis <ArrowRight className="size-4" /></Link>
            <a href="#planos" className="rounded-lg border border-white/15 px-6 py-3 text-center font-medium text-white transition hover:bg-white/5">Ver planos</a>
          </div>
          <p className="mt-4 text-xs text-slate-500">7 dias grátis no nível Pro · Sem cartão · Preço fixo (sem % do MRR)</p>
          <div className="mx-auto mt-10 max-w-lg rounded-3xl border border-white/10 bg-[#0a0a12]/70 p-6 text-left backdrop-blur-md">
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm text-slate-400">MRR — últimos 6 meses</span>
              <span className="text-xs text-brand-light flex items-center gap-1"><TrendingUp className="size-3.5" /> +181%</span>
            </div>
            <p className="text-3xl font-bold text-white mb-4">R$ 11.800</p>
            <div className="h-44">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={DEMO}>
                  <defs>
                    <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10b981" stopOpacity={0.4} />
                      <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: "#0c1512", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, color: "#fff" }} formatter={(v: any) => [`R$ ${v}`, "MRR"]} />
                  <Area type="monotone" dataKey="mrr" stroke="#10b981" strokeWidth={2} fill="url(#g)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-3 gap-3 mt-4">
              {[["Clientes", "284"], ["Churn", "2,1%"], ["LTV", "R$ 4,2k"]].map(([l, v]) => (
                <div key={l} className="rounded-xl bg-white/[0.03] p-3 text-center">
                  <p className="text-xs text-slate-500">{l}</p><p className="text-sm font-semibold text-white">{v}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="recursos" className="px-6 py-20 border-t border-white/5">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-mono uppercase tracking-[0.2em] text-brand-light">Recursos</span>
            <h2 className="mt-4 text-3xl sm:text-4xl font-bold text-white">Todas as métricas que importam</h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((f) => (
              <div key={f.title} className="rounded-2xl border border-white/8 bg-white/[0.02] p-6">
                <div className="h-11 w-11 rounded-xl bg-brand/10 grid place-items-center text-brand-light mb-4"><f.icon className="size-6" /></div>
                <h3 className="font-semibold text-white">{f.title}</h3>
                <p className="mt-2 text-sm text-slate-400 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <HomePricing />

      <section className="px-6 py-24 border-t border-white/5">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white">Pronto para acompanhar seu crescimento?</h2>
          <p className="mt-4 text-slate-400">Crie sua conta e comece com 7 dias grátis no nível Pro.</p>
          <Link href="/login?mode=signup" className="inline-flex items-center gap-2 mt-8 px-6 py-3 rounded-lg bg-brand hover:bg-brand-dark text-white font-medium">Criar conta grátis <ArrowRight className="size-4" /></Link>
          <ul className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-slate-500">
            {["Sem cartão de crédito", "Reembolso de 7 dias", "Em conformidade com a LGPD"].map((x) => (<li key={x} className="flex items-center gap-1.5"><Check className="size-4 text-brand-light" /> {x}</li>))}
          </ul>
        </div>
      </section>

      <SiteFooter />
      <FeedbackWidget />
    </main>
  )
}
