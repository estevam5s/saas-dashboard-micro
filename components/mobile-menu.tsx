"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { BarChart3, Menu, X } from "lucide-react"
import { supabase } from "@/lib/supabase"

const LINKS = [
  { href: "#recursos", label: "Recursos" },
  { href: "#planos", label: "Planos" },
]

// Menu hamburguer FULL-SCREEN para o mobile (ocupa a tela toda).
export function MobileMenu() {
  const [open, setOpen] = useState(false)
  const [authed, setAuthed] = useState<boolean | null>(null)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setAuthed(!!data.session))
  }, [])

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : ""
    return () => { document.body.style.overflow = "" }
  }, [open])

  const close = () => setOpen(false)

  return (
    <div className="md:hidden">
      <button type="button" aria-label="Abrir menu" onClick={() => setOpen(true)} className="grid size-10 place-items-center rounded-lg text-slate-300 hover:text-white">
        <Menu className="size-5" />
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex min-h-dvh w-full flex-col bg-[#0a0e0d] px-6 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" onClick={close} className="flex items-center gap-2 font-bold text-white">
              <img src="/brand-logo.png" alt="SaaSBoard" className="size-8 rounded-lg object-contain" />
              SaaSBoard
            </Link>
            <button type="button" aria-label="Fechar menu" onClick={close} className="grid size-12 place-items-center rounded-full text-white hover:bg-white/10">
              <X className="size-8" strokeWidth={2.5} />
            </button>
          </div>

          <div className="flex flex-1 flex-col justify-between pb-8 pt-14">
            <nav className="flex flex-col gap-8">
              {LINKS.map((l) => (
                <a key={l.href} href={l.href} onClick={close} className="text-4xl font-semibold leading-none text-white transition-opacity hover:opacity-70">
                  {l.label}
                </a>
              ))}
            </nav>
            <div className="flex flex-col gap-3">
              {authed ? (
                <Link href="/app" onClick={close} className="flex h-16 items-center justify-center rounded-2xl bg-brand text-xl font-semibold text-white">Ir para o painel</Link>
              ) : (
                <>
                  <Link href="/login" onClick={close} className="flex h-14 items-center justify-center rounded-2xl border border-white/15 text-lg font-medium text-white">Entrar</Link>
                  <Link href="/login?mode=signup" onClick={close} className="flex h-16 items-center justify-center rounded-2xl bg-brand text-xl font-semibold text-white">Começar grátis</Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
