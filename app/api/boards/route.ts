import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase"
import { getUserFromRequest, getAccessForUser } from "@/lib/saas"

export const dynamic = "force-dynamic"

export async function GET(req: Request) {
  const user = await getUserFromRequest(req)
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })
  const db = createAdminClient()
  const { data } = await db.from("boards").select("*").eq("user_id", user.id).order("created_at")
  return NextResponse.json({ boards: data || [] })
}

export async function POST(req: Request) {
  const user = await getUserFromRequest(req)
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })
  const acc = await getAccessForUser(user.id, user.email)
  const limits: any = acc.limits || {}
  const db = createAdminClient()

  const max = limits.boards ?? 1
  if (max !== -1) {
    const { count } = await db.from("boards").select("id", { count: "exact", head: true }).eq("user_id", user.id)
    if ((count || 0) >= max) {
      return NextResponse.json({ error: `Limite de painéis do plano atingido (${max}). Faça upgrade.`, code: "LIMIT" }, { status: 402 })
    }
  }

  const body = await req.json().catch(() => ({}))
  const { data, error } = await db.from("boards").insert({
    user_id: user.id,
    name: body.name || "Meu SaaS",
    currency: body.currency || "BRL",
    color: body.color || "#10b981",
  }).select().single()
  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json({ board: data })
}

export async function PATCH(req: Request) {
  const user = await getUserFromRequest(req)
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })
  const body = await req.json().catch(() => ({}))
  if (!body.id) return NextResponse.json({ error: "id obrigatório" }, { status: 400 })
  const db = createAdminClient()
  const patch: any = { updated_at: new Date().toISOString() }
  for (const k of ["name", "currency", "color"]) if (body[k] !== undefined) patch[k] = body[k]
  const { data, error } = await db.from("boards").update(patch).eq("id", body.id).eq("user_id", user.id).select().single()
  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json({ board: data })
}

export async function DELETE(req: Request) {
  const user = await getUserFromRequest(req)
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 })
  const id = new URL(req.url).searchParams.get("id")
  if (!id) return NextResponse.json({ error: "id obrigatório" }, { status: 400 })
  await createAdminClient().from("boards").delete().eq("id", id).eq("user_id", user.id)
  return NextResponse.json({ ok: true })
}
