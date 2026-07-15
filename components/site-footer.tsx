import Link from "next/link";
import { BarChart3, Lock, ShieldCheck, ArrowUp, Github, Mail, Globe, Heart } from "lucide-react";

const COLS: [string, [string, string][]][] = [
  ["Produto", [["Recursos", "/#recursos"], ["Planos", "/#planos"], ["Entrar", "/login"]]],
  ["Empresa", [["Sobre", "/"], ["Contato", "mailto:contato@saasboard.com.br"], ["Painel", "/app"]]],
  ["Legal", [["Termos de uso", "/legal/termos"], ["Política de Privacidade", "/legal/privacidade"], ["Política de Cookies", "/legal/cookies"], ["LGPD", "/legal/lgpd"]]],
];

export function SiteFooter() {
  return (
    <footer className="border-t border-white/5 bg-[#0a0e0d] text-slate-200">
      <div className="mx-auto max-w-6xl px-6 py-14">
        <div className="grid gap-10 md:grid-cols-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="grid size-9 place-items-center rounded-lg bg-brand"><BarChart3 className="size-5 text-white" /></span>
              <span className="text-lg font-bold text-white">SaaSBoard</span>
            </div>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-slate-400">Métricas de SaaS num só painel — MRR, churn, LTV, CAC e retenção, automáticos.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-500"><Lock className="size-3.5" /> SSL Secured</span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/30 bg-brand/10 text-brand px-3 py-1 text-xs font-semibold"><ShieldCheck className="size-3.5" /> LGPD Compliant</span>
            </div>
            <div className="mt-5 flex gap-2">
              <a href="https://github.com/estevam5s" target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="grid size-10 place-items-center rounded-xl border border-dashed border-white/10 text-slate-400 transition-colors hover:border-brand/50 hover:text-white"><Github className="size-5" /></a>
              <a href="mailto:contato@saasboard.com.br" aria-label="E-mail" className="grid size-10 place-items-center rounded-xl border border-dashed border-white/10 text-slate-400 transition-colors hover:border-brand/50 hover:text-white"><Mail className="size-5" /></a>
              <a href="https://saas-dashboard-micro.vercel.app" aria-label="Site" className="grid size-10 place-items-center rounded-xl border border-dashed border-white/10 text-slate-400 transition-colors hover:border-brand/50 hover:text-white"><Globe className="size-5" /></a>
            </div>
          </div>
          {COLS.map(([h, links]) => (
            <div key={h}>
              <h4 className="mb-3 text-xs font-bold uppercase tracking-widest text-white">{h}</h4>
              <ul className="space-y-2.5">
                {links.map(([l, href]) => (
                  <li key={l}>
                    {href.startsWith("mailto:") ? (
                      <a href={href} className="text-sm text-slate-400 transition-colors hover:text-white">{l}</a>
                    ) : (
                      <Link href={href} className="text-sm text-slate-400 transition-colors hover:text-white">{l}</Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/5 pt-6 text-center text-xs text-slate-500 sm:flex-row sm:text-left">
          <span>© {new Date().getFullYear()} SaaSBoard · Painel de métricas de SaaS</span>
          <span className="flex items-center gap-1.5">Feito com <Heart className="size-3.5 fill-red-500 text-red-500" /> no Brasil</span>
          <a href="#top" className="flex items-center gap-1.5 transition-colors hover:text-white"><ArrowUp className="size-3.5" /> Voltar ao topo</a>
        </div>
      </div>
    </footer>
  );
}
