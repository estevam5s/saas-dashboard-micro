import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase"
import { getUserFromRequest, isAdminEmail } from "@/lib/saas"

export const dynamic = "force-dynamic"

// Registro do portfólio de SaaS (admin-only). Cada linha = 1 sistema integrado.
async function requireAdmin(req: Request) {
  const user = await getUserFromRequest(req)
  if (!user) return { error: NextResponse.json({ error: "unauthorized" }, { status: 401 }) }
  if (!isAdminEmail(user.email)) return { error: NextResponse.json({ error: "forbidden" }, { status: 403 }) }
  return { user }
}

export async function GET(req: Request) {
  const { error } = await requireAdmin(req); if (error) return error
  const db = createAdminClient()
  const { data } = await db.from("saas_registry").select("*").order("name")
  return NextResponse.json({ saas: data || [] })
}

export async function POST(req: Request) {
  const { error } = await requireAdmin(req); if (error) return error
  const b = await req.json().catch(() => ({}))
  if (!b.slug || !b.name) return NextResponse.json({ error: "slug e name obrigatórios" }, { status: 400 })
  const db = createAdminClient()
  const { data, error: e } = await db.from("saas_registry").insert({
    slug: b.slug, name: b.name, category: b.category ?? null, dir_path: b.dir_path ?? null,
    vercel_url: b.vercel_url ?? null, stripe_account: b.stripe_account ?? null, supabase_ref: b.supabase_ref ?? null,
    billing_model: b.billing_model ?? null, meta_account_id: b.meta_account_id ?? null,
    default_daily_budget_cents: b.default_daily_budget_cents ?? 2000, notes: b.notes ?? null,
  }).select().single()
  if (e) return NextResponse.json({ error: e.message }, { status: 400 })
  return NextResponse.json({ saas: data })
}

export async function PATCH(req: Request) {
  const { error } = await requireAdmin(req); if (error) return error
  const b = await req.json().catch(() => ({}))
  if (!b.slug) return NextResponse.json({ error: "slug obrigatório" }, { status: 400 })
  const patch: Record<string, unknown> = { updated_at: new Date().toISOString() }
  for (const k of ["name", "category", "dir_path", "vercel_url", "stripe_account", "supabase_ref",
    "billing_model", "utmify_configured", "utmify_webhook_id", "meta_account_id",
    "default_daily_budget_cents", "status", "notes"]) if (b[k] !== undefined) patch[k] = b[k]
  const db = createAdminClient()
  const { data, error: e } = await db.from("saas_registry").update(patch).eq("slug", b.slug).select().single()
  if (e) return NextResponse.json({ error: e.message }, { status: 400 })
  return NextResponse.json({ saas: data })
}
