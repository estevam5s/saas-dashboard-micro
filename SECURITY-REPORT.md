# Relatório de Segurança — SaaSBoard (saasboard)

**Data:** 2026-07-03 · **Escopo:** app Next.js 15 + Supabase (uso autorizado, defensivo, não-destrutivo)
**Alvo:** https://saas-dashboard-micro.vercel.app · Supabase `bmyhqfyhmzaztfveeyhh`

## Sumário executivo

Postura **boa**. RLS efetivo (0 tabelas com leitura anônima), webhook Stripe valida assinatura (400),
sem segredos no código rastreado nem no histórico git. Corrigidos: headers de segurança ausentes e
dependência transitiva postcss. Reexecutados (retest) confirmando.

| Antes | Depois |
|---|---|
| 6 findings de headers + 2 deps moderate | 2 findings LOW residuais, 0 vulnerabilidades de deps |

## Findings & correções

### ✅ Corrigido — Headers de segurança ausentes (MÉDIO · A05)
- Faltavam CSP, X-Frame-Options (clickjacking), X-Content-Type-Options, Referrer-Policy, Permissions-Policy, HSTS.
- **Correção:** `next.config.mjs` → `headers()` com CSP (allowlist Supabase/Stripe), XFO SAMEORIGIN, nosniff,
  Referrer-Policy, Permissions-Policy, HSTS (2 anos) + `poweredByHeader:false`. Retest: 6 → 2 findings.

### ✅ Corrigido — postcss <8.5.10 (MÉDIO · A06)
- `npm audit` → postcss transitivo (XSS no CSS stringify, GHSA-qx2v-qp2m-jg93).
- **Correção:** `overrides.postcss: $postcss` + devDep `^8.5.10`. `npm audit` → **0 vulnerabilidades**.

### ✅ OK — RLS / PostgREST (A01)
- Nenhuma tabela legível anonimamente. RLS efetivo.

### ✅ OK — Webhook Stripe (A08)
- `POST /api/webhook` sem assinatura → 400.

### ✅ OK — Segredos
- Nenhum `sk_live`/`service_role`/chave privada rastreado; histórico git limpo. As 6 ocorrências do
  scanner são LOW (chaves públicas `anon`/`NEXT_PUBLIC_*` e falsos positivos).

## Residual (aceito · LOW)
- **CSP `unsafe-inline`/`unsafe-eval`:** exigido pelo runtime do Next sem nonce. Risco baixo.
- **CORS `*`:** default da Vercel em assets estáticos, sem credenciais — sem impacto.

## Mapa OWASP 2021
A01 ✅ · A02 ✅ (HSTS) · A03 (CSP mitiga XSS) · A05 ✅ · A06 ✅ · A08 ✅
