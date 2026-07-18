import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase'
import { getUserFromRequest, isAdminEmail } from '@/lib/saas'
export const dynamic = 'force-dynamic'
export async function GET(req: Request) {
  const user = await getUserFromRequest(req)
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  if (!isAdminEmail(user.email)) return NextResponse.json({ error: 'forbidden' }, { status: 403 })
  const { data } = await createAdminClient().from('feedback').select('*').order('created_at', { ascending: false }).limit(300)
  return NextResponse.json({ items: data ?? [] })
}
