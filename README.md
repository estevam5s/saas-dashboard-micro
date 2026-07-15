<div align="center">

<img src="public/brand-logo.png" alt="SaaSBoard" width="130" />

# SaaSBoard — Painel de Métricas de SaaS (MRR, Churn, LTV)

**Saiba a saúde do seu SaaS num só painel: MRR, ARR, churn, ARPU, LTV, CAC, cohorts e crescimento — calculados automaticamente, em português e a preço fixo.**

O **SaaSBoard** é um painel de **métricas de SaaS**: acompanha **MRR/ARR**, **churn** de receita e clientes, **ARPU**, **LTV**, **CAC**, cohorts de retenção e crescimento período a período — calculados automaticamente a partir dos seus dados. Chega de planilha: métricas prontas, campanhas e metas, com planos.

🔗 **Produção:** [saas-dashboard-micro.vercel.app](https://saas-dashboard-micro.vercel.app)

<br/>

![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind_CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white)
![Recharts](https://img.shields.io/badge/Recharts-FF6384?style=for-the-badge&logo=chartdotjs&logoColor=white)
![Stripe](https://img.shields.io/badge/Stripe-635BFF?style=for-the-badge&logo=stripe&logoColor=white)
![Deploy_Vercel](https://img.shields.io/badge/Deploy_Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

</div>

---

## 🎯 O que é o SaaSBoard

Um **dashboard de métricas de SaaS** que transforma seus dados de assinatura em indicadores de negócio (MRR, churn, LTV, CAC, cohorts) — para decidir com dado, não com achismo.

## 👥 Para quem serve

- **Founders de SaaS** que precisam acompanhar MRR/churn.
- **Times de growth/finanças** que querem indicadores prontos.
- Quem cansou de **montar planilha** de métricas.

## ✨ Funcionalidades

- **MRR/ARR e crescimento** — evolução período a período
- **Churn** — receita e clientes
- **ARPU, LTV, CAC** — automáticos
- **Cohorts** — retenção por safra
- **Boards e campanhas** — (`/app`, `/api/boards`, `/app/admin/campanhas`, `/api/campaigns`)
- **Metas e alertas** — por métrica
- **Billing e admin** — (`/app/billing`, `/app/admin`)

## 💳 Billing (Stripe)

`/api/checkout` → `/api/webhook` (assinado) → `/api/portal`. Preço fixo (sem % do MRR).

## 🧰 Stack tecnológica

- **Next.js** (App Router) · **React** · **TypeScript**
- **Tailwind CSS** + **lucide-react**
- **Supabase** (Postgres, Auth, RLS)
- **Recharts** (gráficos) · **Stripe** · **Vercel**

## 🧭 Rotas principais

- **Público**: `/`, `/login`, `/2fa`, `/legal/[doc]`
- **App**: `/app`, `/app/billing`, `/app/admin`, `/app/admin/campanhas`
- **API**: `/api/metrics`, `/api/boards`, `/api/campaigns`, `/api/saas`, `/api/plans`, `/api/checkout`, `/api/subscription`, `/api/portal`, `/api/webhook`, `/api/admin`

## 🔐 Variáveis de ambiente

```env
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

## ▶️ Como rodar localmente

```bash
npm install\ncp .env.example .env.local   # preencha as variáveis\nnpm run dev
```

## 📜 Scripts

| Script | Ação |\n|---|---|\n| `npm run dev` | desenvolvimento |\n| `npm run build` | build de produção |\n| `npm run start` | sobe o build |\n| `npm run lint` | lint |

## 🛡️ Segurança

- Autenticação e isolamento de dados por conta (RLS no Supabase).\n- Webhooks de pagamento assinados; chave `service_role` restrita ao servidor.\n- 2FA quando disponível e boas práticas de headers/CSP.

## 🗺️ Roadmap

- Conectores automáticos (Stripe/gateway)
- Previsão de MRR/churn
- Segmentação de cohorts avançada
- Relatórios agendados

## 📄 Licença

Projeto proprietário. Todos os direitos reservados ao autor.

---

<div align="center">
Feito com ❤ · <a href="https://saas-dashboard-micro.vercel.app">saas-dashboard-micro.vercel.app</a>
</div>
