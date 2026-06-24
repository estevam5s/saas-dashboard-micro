// Cálculo dos KPIs de SaaS a partir das entradas de métricas (série temporal).
// Valores monetários em centavos.

export type MetricEntry = {
  period_date: string
  mrr: number
  active_customers: number
  new_customers: number
  churned_customers: number
  churned_mrr: number
  expansion_mrr: number
  marketing_spend: number
}

export type KpiSummary = {
  mrr: number
  arr: number
  active_customers: number
  arpu: number               // receita média por usuário (centavos)
  mrr_growth: number         // % vs período anterior
  customer_growth: number    // % vs período anterior
  revenue_churn: number      // % churn de receita no último período
  customer_churn: number     // % churn de clientes no último período
  ltv: number                // lifetime value (centavos)
  cac: number                // custo de aquisição (centavos)
  ltv_cac: number            // razão LTV/CAC
  net_new_mrr: number        // novo + expansão − churned (centavos)
}

function pct(curr: number, prev: number): number {
  if (!prev) return curr > 0 ? 100 : 0
  return Math.round(((curr - prev) / prev) * 1000) / 10
}

export function computeKpis(entries: MetricEntry[]): KpiSummary {
  const sorted = [...entries].sort((a, b) => a.period_date.localeCompare(b.period_date))
  const last = sorted[sorted.length - 1]
  const prev = sorted[sorted.length - 2]
  if (!last) {
    return { mrr: 0, arr: 0, active_customers: 0, arpu: 0, mrr_growth: 0, customer_growth: 0, revenue_churn: 0, customer_churn: 0, ltv: 0, cac: 0, ltv_cac: 0, net_new_mrr: 0 }
  }

  const mrr = last.mrr
  const arr = mrr * 12
  const active = last.active_customers
  const arpu = active ? Math.round(mrr / active) : 0

  const mrr_growth = prev ? pct(mrr, prev.mrr) : 0
  const customer_growth = prev ? pct(active, prev.active_customers) : 0

  const baseMrr = prev?.mrr || mrr
  const baseCustomers = prev?.active_customers || active
  const revenue_churn = baseMrr ? Math.round((last.churned_mrr / baseMrr) * 1000) / 10 : 0
  const customer_churn = baseCustomers ? Math.round((last.churned_customers / baseCustomers) * 1000) / 10 : 0

  // LTV = ARPU / churn de receita (mensal). Se churn 0, usa 3% padrão p/ não estourar.
  const churnRate = revenue_churn > 0 ? revenue_churn / 100 : 0.03
  const ltv = Math.round(arpu / churnRate)

  // CAC = gasto de marketing do período / novos clientes
  const cac = last.new_customers ? Math.round(last.marketing_spend / last.new_customers) : 0
  const ltv_cac = cac ? Math.round((ltv / cac) * 10) / 10 : 0

  const net_new_mrr = (mrr - (prev?.mrr || 0))

  return { mrr, arr, active_customers: active, arpu, mrr_growth, customer_growth, revenue_churn, customer_churn, ltv, cac, ltv_cac, net_new_mrr }
}

export function seriesFor(entries: MetricEntry[]) {
  return [...entries].sort((a, b) => a.period_date.localeCompare(b.period_date)).map((e) => ({
    date: e.period_date,
    mrr: Math.round(e.mrr / 100),
    customers: e.active_customers,
    new_customers: e.new_customers,
    churned: e.churned_customers,
  }))
}
