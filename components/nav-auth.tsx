"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"

/**
 * Botões de auth do header: "Dashboard" quando logado, "Entrar" + "Começar
 * grátis" quando deslogado. Mantém o estado deslogado enquanto a sessão é
 * resolvida, para nunca mostrar o Dashboard a quem não está autenticado.
 */
export function NavAuth() {
  const [authed, setAuthed] = useState<boolean | null>(null)

  useEffect(() => {
    let active = true
    supabase.auth.getSession().then(({ data }) => {
      if (active) setAuthed(!!data.session)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setAuthed(!!session)
    })
    return () => {
      active = false
      sub.subscription.unsubscribe()
    }
  }, [])

  if (authed) {
    return (
      <Link href="/app" className="px-4 py-2 rounded-lg bg-brand hover:bg-brand-dark text-white text-sm font-medium transition">
        Dashboard
      </Link>
    )
  }

  return (
    <>
      <Link href="/login" className="text-sm text-slate-300 hover:text-white">Entrar</Link>
      <Link href="/login?mode=signup" className="px-4 py-2 rounded-lg bg-brand hover:bg-brand-dark text-white text-sm font-medium transition">Começar grátis</Link>
    </>
  )
}
