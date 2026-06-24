import { createClient } from "@supabase/supabase-js"

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

// Browser client (sessão persistida)
export const supabase = createClient(url, anon, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
})

// Admin client (service_role) — somente em rotas server-side
export function createAdminClient() {
  const service = process.env.SUPABASE_SERVICE_ROLE_KEY!
  return createClient(url, service, { auth: { persistSession: false, autoRefreshToken: false } })
}
