# SaaSBoard — Plano de Preços & Análise de Mercado

> **SaaSBoard** é um painel de **métricas de SaaS** (MRR, ARR, churn, crescimento, LTV) em português.
> Acompanhe a saúde do seu negócio de assinatura num único dashboard — sem planilhas.

---

## 1. Análise de mercado

### Panorama
O mercado de _subscription analytics_ cresce junto com a economia de assinaturas. Fundadores e times
de produto precisam acompanhar **MRR, churn, ARPU, LTV e crescimento** de forma confiável. As ferramentas
de referência integram-se ao Stripe e cobram por volume de receita rastreada — o que fica caro rápido.

### Concorrentes de referência (preços observados em 2025/2026)

| Player | Grátis | Entrada | Intermediário | Avançado |
|---|---|---|---|---|
| **Baremetrics** | Trial | ~US$ 58/mês (Metrics) | ~US$ 108/mês | Enterprise (sob consulta) |
| **ChartMogul** | Até US$ 10k MRR grátis | ~US$ 100/mês | escala por MRR | Enterprise |
| **ProfitWell (Paddle)** | Métricas grátis | — | add-ons pagos | Enterprise |
| **Putler** | Trial | ~US$ 29/mês | ~US$ 79/mês | ~US$ 249/mês |
| **Stripe Sigma** | — | ~US$ 20/mês+ | por uso | — |

**Conclusão:** as ferramentas internacionais cobram de US$ 29 a US$ 100+/mês e escalam pelo MRR rastreado,
ficando caras para PMEs e fundadores brasileiros. O SaaSBoard se posiciona como alternativa **acessível,
em português, com preço fixo previsível** (não cobramos um % do seu faturamento), abaixo da média global.

### Diferenciais do SaaSBoard no Brasil
- Interface e suporte 100% em português.
- Preço **fixo e previsível** — sem cobrar percentual do seu MRR.
- Entrada manual ou via API: funciona mesmo sem Stripe (qualquer gateway/PIX/boleto).
- Valores em Real, com nota fiscal.
- LGPD: dados de cada conta isolados (RLS).

### Conformidade (nada irregular)
- **Não vendemos armazenamento em GB** — cobramos por _uso funcional_ (nº de painéis/produtos rastreados,
  histórico de métricas, membros, integrações), prática padrão e transparente do setor de analytics.
- Os dados de métricas são **inseridos pelo próprio usuário** ou importados por integração autorizada;
  **não acessamos contas bancárias** nem processamos pagamentos de terceiros.
- Tratamento de dados em conformidade com a **LGPD** (dados isolados por conta, sem revenda).
- Teste grátis de 7 dias e **garantia de reembolso de 7 dias** nos planos pagos (direito de
  arrependimento — art. 49 do CDC, aplicado de forma ampla).

---

## 2. Planos e preços

> Ciclo anual com **−20%** (equivale a ~2,4 meses grátis no ano). Valores em BRL.

| Plano | Mensal | Anual (equiv./mês) | Público-alvo |
|---|---|---|---|
| **Inicial** | Grátis | Grátis | Validar / projeto pessoal |
| **Starter** | R$ 29/mês | R$ 23/mês (R$ 278/ano) | Indie hacker / 1 produto |
| **Pro** ⭐ | R$ 79/mês | R$ 63/mês (R$ 758/ano) | Startup / PME em crescimento |
| **Enterprise** | R$ 249/mês | R$ 199/mês (R$ 2.390/ano) | Portfólio / agência / equipe |

### Detalhamento de funcionalidades

#### 🆓 Inicial — Grátis
- **1 painel** (1 produto SaaS rastreado)
- Métricas essenciais: **MRR, clientes ativos, novos clientes**
- Entrada **manual** de dados
- Gráfico de evolução (últimos 3 meses)
- Histórico de **30 dias**
- 1 usuário
- Suporte da comunidade

#### 🚀 Starter — R$ 29/mês
- Tudo do Inicial, mais:
- **3 painéis**
- Métricas completas: **MRR, ARR, ARPU, churn (receita e clientes), crescimento**
- Histórico de **12 meses**
- **Metas e alertas** por métrica
- Exportar relatórios em **CSV**
- Comparativo entre períodos
- Suporte por e-mail

#### ⭐ Pro — R$ 79/mês (mais popular)
- Tudo do Starter, mais:
- **10 painéis**
- **LTV, CAC, payback, MRR por plano/segmento**
- **Cohorts** de retenção
- Histórico **ilimitado**
- **API de integração** (importar métricas automaticamente)
- Relatórios em **PDF** e dashboards compartilháveis (link público)
- **5 membros** de equipe
- Alertas por e-mail
- Suporte prioritário

#### 🏢 Enterprise — R$ 249/mês
- Tudo do Pro, mais:
- **Painéis ilimitados** (portfólio de produtos)
- **Membros ilimitados** + papéis e permissões
- **Marca própria** (white-label) nos relatórios e links públicos
- **SSO** e log de auditoria
- Webhooks e API com limites ampliados
- Relatórios agendados por e-mail
- Gerente de conta dedicado (SLA)

---

## 3. Limites por plano (resumo técnico)

| Recurso | Inicial | Starter | Pro | Enterprise |
|---|---|---|---|---|
| Painéis (produtos) | 1 | 3 | 10 | ∞ |
| Métricas | Essenciais (3) | Completas | Completas + LTV/CAC | Todas |
| Cohorts de retenção | — | — | ✓ | ✓ |
| Histórico | 30 dias | 12 meses | Ilimitado | Ilimitado |
| Metas e alertas | — | ✓ | ✓ + e-mail | ✓ + e-mail |
| Exportar | — | CSV | CSV, PDF | CSV, PDF |
| Link público / compartilhar | — | — | ✓ | ✓ white-label |
| API | — | — | ✓ | ✓ ampliada |
| Membros | 1 | 1 | 5 | ∞ |
| SSO / auditoria | — | — | — | ✓ |
| Suporte | Comunidade | E-mail | Prioritário | Dedicado (SLA) |

> **Sem cobrança por armazenamento em GB.** A cobrança é por uso funcional (painéis, histórico de
> métricas, membros e integrações), modelo padrão e transparente do mercado de analytics — e **sem
> cobrar percentual do seu faturamento**, ao contrário dos concorrentes internacionais.

---

## 4. Política de teste e reembolso
- **7 dias grátis** com acesso ao nível **Pro** ao criar a conta (sem cartão).
- Após o teste, sem assinatura, a conta passa ao plano **Inicial** (rotas/recursos reduzidos);
  os dados continuam salvos, mas painéis e métricas avançadas além do limite ficam bloqueados.
- Planos pagos têm **garantia de reembolso de 7 dias** (direito de arrependimento).
- Pagamento seguro via **Stripe**. Nota fiscal automática.
