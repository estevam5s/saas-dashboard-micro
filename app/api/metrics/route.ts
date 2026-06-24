import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase"
import { getUserFromRequest, getAccessForUser } from "@/lib/saas"
import { computeKpis, seriesFor } from "@/lib/metrics"

export const dynamic = "force-dynamic"

// GET /api/metrics?board=<id> -> entradas + KPIs + série
export async function GET(req: Request) {
  const user = await getUserFromRequest(req)
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })
  const acc = await getAccessForUser(user.id, user.email)
  const limits: any = acc.limits || {}
  const db = createAdminClient()
  const boardId = new URL(req.url).searchParams.get("board")
  if (!boardId) return NextResponse.json({ error: "board obrigatório" }, { status: 400 })

  // confere posse do board
  const { data: board } = await db.from("boards").select("*").eq("id", boardId).eq("user_id", user.id).maybeSingle()
  if (!board) return NextResponse.json({ error: "Painel não encontrado" }, { status: 404 })

  let q = db.from("metric_entries").select("*").eq("board_id", boardId).eq("user_id", user.id).order("period_date")
  // gating: histórico limitado por plano
  const histDays = limits.history_days
  if (typeof histDays === "number" && histDays > 0) {
    const since = new Date(Date.now() - histDays * 86400000).toISOString().slice(0, 10)
    q = q.gte("period_date", since)
  }
  const { data: entries } = await q

  const list = (entries || []) as any[]
  return NextResponse.json({
    board,
    entries: list,
    kpis: computeKpis(list),
    series: seriesFor(list),
    metrics_level: limits.metrics || "basic",
    cohorts: !!limits.cohorts || acc.isAdmin,
  })
}

// POST /api/metrics -> cria/atualiza entrada (upsert por board+period_date)
export async function POST(req: Request) {
  const user = await getUserFromRequest(req)
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })
  const body = await req.json().catch(() => ({}))
  if (!body.board_id || !body.period_date) return NextResponse.json({ error: "board_id e period_date obrigatórios" }, { status: 400 })
  const db = createAdminClient()

  const { data: board } = await db.from("boards").select("id").eq("id", body.board_id).eq("user_id", user.id).maybeSingle()
  if (!board) return NextResponse.json({ error: "Painel não encontrado" }, { status: 404 })

  const row: any = {
    board_id: body.board_id, user_id: user.id, period_date: body.period_date,
    mrr: Math.round((body.mrr || 0)), active_customers: body.active_customers || 0,
    new_customers: body.new_customers || 0, churned_customers: body.churned_customers || 0,
    churned_mrr: Math.round((body.churned_mrr || 0)), expansion_mrr: Math.round((body.expansion_mrr || 0)),
    marketing_spend: Math.round((body.marketing_spend || 0)), note: body.note || null,
    updated_at: new Date().toISOString(),
  }
  const { data, error } = await db.from("metric_entries").upsert(row, { onConflict: "board_id,period_date" }).select().single()
  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json({ entry: data })
}

export async function DELETE(req: Request) {
  const user = await getUserFromRequest(req)
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })
  const id = new URL(req.url).searchParams.get("id")
  if (!id) return NextResponse.json({ error: "id obrigatório" }, { status: 400 })
  await createAdminClient().from("metric_entries").delete().eq("id", id).eq("user_id", user.id)
  return NextResponse.json({ ok: true })
}
