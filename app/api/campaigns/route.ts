import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase"
import { getUserFromRequest, isAdminEmail } from "@/lib/saas"

export const dynamic = "force-dynamic"

// UTM padrão para todas as campanhas Meta (macros dinâmicas do Meta → UTMify)
const UTM_TEMPLATE =
  "utm_source=FB&utm_campaign={{campaign.name}}|{{campaign.id}}&utm_medium={{adset.name}}|{{adset.id}}&utm_content={{ad.name}}|{{ad.id}}&utm_term={{placement}}"

async function requireAdmin(req: Request) {
  const user = await getUserFromRequest(req)
  if (!user) return { error: NextResponse.json({ error: "unauthorized" }, { status: 401 }) }
  if (!isAdminEmail(user.email)) return { error: NextResponse.json({ error: "forbidden" }, { status: 403 }) }
  return { user }
}

// GET — lista campanhas (opcional ?saas=slug) com totais de gasto
export async function GET(req: Request) {
  const { error } = await requireAdmin(req); if (error) return error
  const db = createAdminClient()
  const saas = new URL(req.url).searchParams.get("saas")
  let query = db.from("campaigns").select("*").order("created_at", { ascending: false })
  if (saas) query = query.eq("saas_slug", saas)
  const { data: campaigns } = await query
  const totals = (campaigns || []).reduce(
    (a, c) => ({
      spend: a.spend + (c.total_spend_cents || 0),
      revenue: a.revenue + (c.revenue_cents || 0),
      results: a.results + (c.results || 0),
      budget: a.budget + (c.daily_budget_cents || 0),
    }),
    { spend: 0, revenue: 0, results: 0, budget: 0 },
  )
  return NextResponse.json({ campaigns: campaigns || [], totals, utm_template: UTM_TEMPLATE })
}

// POST — cria uma campanha em RASCUNHO (o Claude/skill preenche/publica depois; nunca publica aqui)
export async function POST(req: Request) {
  const { error } = await requireAdmin(req); if (error) return error
  const b = await req.json().catch(() => ({}))
  if (!b.saas_slug) return NextResponse.json({ error: "saas_slug obrigatório" }, { status: 400 })
  const db = createAdminClient()
  const { data: saas } = await db.from("saas_registry").select("*").eq("slug", b.saas_slug).maybeSingle()
  if (!saas) return NextResponse.json({ error: "SaaS não encontrado no registro" }, { status: 404 })

  const name = b.name || `${saas.name} — Captação de Leads`
  const { data, error: e } = await db.from("campaigns").insert({
    saas_slug: saas.slug,
    name,
    platform: "meta",
    objective: b.objective || "leads",
    conversion_location: b.conversion_location || "site",
    performance_goal: b.performance_goal || "landing_page_views",
    status: "rascunho", // NUNCA publica automaticamente
    meta_account_id: b.meta_account_id || saas.meta_account_id || null,
    fb_page: b.fb_page || saas.name,
    destination_url: b.destination_url || saas.vercel_url,
    utm_params: b.utm_params || UTM_TEMPLATE,
    daily_budget_cents: b.daily_budget_cents ?? saas.default_daily_budget_cents ?? 2000,
    currency: b.currency || "BRL",
    created_by: b.created_by || "admin",
    audience: b.audience || {},
    creative: b.creative || {},
    notes: b.notes || "Rascunho criado pelo painel. A skill do Claude executa a criação no Meta (sem publicar).",
  }).select().single()
  if (e) return NextResponse.json({ error: e.message }, { status: 400 })
  return NextResponse.json({ campaign: data })
}

// PATCH — atualiza status/gasto/ids da campanha (usado pela skill do Claude após criar no Meta)
export async function PATCH(req: Request) {
  const { error } = await requireAdmin(req); if (error) return error
  const b = await req.json().catch(() => ({}))
  if (!b.id) return NextResponse.json({ error: "id obrigatório" }, { status: 400 })
  const patch: Record<string, unknown> = { updated_at: new Date().toISOString() }
  for (const k of ["name", "status", "objective", "conversion_location", "performance_goal",
    "meta_campaign_id", "meta_account_id", "fb_page", "destination_url", "utm_params",
    "daily_budget_cents", "lifetime_budget_cents", "total_spend_cents", "impressions",
    "clicks", "results", "revenue_cents", "audience", "creative", "notes"]) if (b[k] !== undefined) patch[k] = b[k]
  if (b.total_spend_cents !== undefined || b.impressions !== undefined) patch.last_synced_at = new Date().toISOString()
  // trava de segurança: não deixa o painel marcar "ativa" sem meta_campaign_id
  if (patch.status === "ativa" && !b.meta_campaign_id) {
    const db0 = createAdminClient()
    const { data: cur } = await db0.from("campaigns").select("meta_campaign_id").eq("id", b.id).maybeSingle()
    if (!cur?.meta_campaign_id) return NextResponse.json({ error: "Campanha sem meta_campaign_id não pode ficar ativa." }, { status: 400 })
  }
  const db = createAdminClient()
  const { data, error: e } = await db.from("campaigns").update(patch).eq("id", b.id).select().single()
  if (e) return NextResponse.json({ error: e.message }, { status: 400 })
  // registra snapshot de gasto do dia se veio total_spend
  if (b.spend_today_cents !== undefined) {
    const today = new Date().toISOString().slice(0, 10)
    await db.from("campaign_spend").upsert({
      campaign_id: b.id, spend_date: today, spend_cents: b.spend_today_cents,
      impressions: b.impressions ?? 0, clicks: b.clicks ?? 0, results: b.results ?? 0, revenue_cents: b.revenue_cents ?? 0,
    }, { onConflict: "campaign_id,spend_date" })
  }
  return NextResponse.json({ campaign: data })
}

export async function DELETE(req: Request) {
  const { error } = await requireAdmin(req); if (error) return error
  const id = new URL(req.url).searchParams.get("id")
  if (!id) return NextResponse.json({ error: "id obrigatório" }, { status: 400 })
  await createAdminClient().from("campaigns").delete().eq("id", id)
  return NextResponse.json({ ok: true })
}
