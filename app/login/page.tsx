"use client"

import { Suspense, useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { useAuth } from "@/contexts/auth-context"
import AuthExperience from "@/components/auth-experience"

export const dynamic = "force-dynamic"

const HERO = "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1400&q=80" // dashboards / métricas

export default function LoginPage() {
  return <Suspense fallback={null}><Inner /></Suspense>
}

function Inner() {
  const router = useRouter()
  const params = useSearchParams()
  const next = params.get("next") || "/app"
  const { signIn, signInWithGoogle, signUp } = useAuth()
  const [mode, setMode] = useState<"login" | "register">(params.get("mode") === "signup" ? "register" : "login")
  useEffect(() => { if (params.get("mode") === "signup") setMode("register") }, [params])

  async function onLogin(email: string, password: string) {
    const { error } = await signIn(email, password)
    if (error) return error.message?.includes("Invalid login") ? "E-mail ou senha incorretos." : (error.message || "Falha na autenticação.")
    router.push(next)
  }
  async function onRegister({ name, email, password }: { name: string; email: string; password: string }) {
    const { error } = await signUp(email, password, name)
    if (error) return error.message || "Não foi possível criar a conta."
    router.push(next)
  }
  async function onGoogle() { await signInWithGoogle() }

  return (
    <AuthExperience
      mode={mode}
      appName="SaaSBoard"
      logoSrc="/brand-logo.png"
      siteUrl="/"
      heroImageSrc={HERO}
      heroTagline="MRR, churn e crescimento do seu SaaS em um só painel."
      accent="#6366f1"
      onLogin={onLogin}
      onRegister={onRegister}
      onGoogle={onGoogle}
      onSwitchMode={() => setMode((m) => (m === "login" ? "register" : "login"))}
    />
  )
}
