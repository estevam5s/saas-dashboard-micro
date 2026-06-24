-- ╔══════════════════════════════════════════════════════════════════╗
-- ║  SaaSBoard — Schema SaaS (painel de métricas de SaaS)              ║
-- ╚══════════════════════════════════════════════════════════════════╝

create extension if not exists pgcrypto;

-- ── profiles ──────────────────────────────────────────────────────────
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  plan_slug text default 'inicial',
  trial_ends_at timestamptz,
  is_demo boolean default false,
  created_at timestamptz default now()
);

-- ── Planos ────────────────────────────────────────────────────────────
create table if not exists public.app_plans (
  slug text primary key,
  name text not null,
  description text,
  price_month integer not null default 0,
  price_year integer not null default 0,
  stripe_price_month text,
  stripe_price_year text,
  features jsonb default '[]'::jsonb,
  limits jsonb default '{}'::jsonb,
  highlighted boolean default false,
  sort_order integer default 0
);

-- ── Assinaturas ───────────────────────────────────────────────────────
create table if not exists public.app_subscriptions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  plan_slug text not null default 'inicial',
  status text not null default 'inactive',
  stripe_customer_id text,
  stripe_subscription_id text,
  cycle text,
  current_period_end timestamptz,
  refund_eligible_until timestamptz,
  cancel_at_period_end boolean default false,
  updated_at timestamptz default now()
);

-- ── Eventos de pagamento (idempotência do webhook) ────────────────────
create table if not exists public.app_payment_events (
  id text primary key,
  type text,
  user_id uuid,
  created_at timestamptz default now()
);

-- ── Boards (cada SaaS/produto rastreado pelo usuário) ─────────────────
create table if not exists public.boards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null default 'Meu SaaS',
  slug text,
  currency text default 'BRL',
  color text default '#10b981',
  public_token text,                 -- link público (planos Pro+)
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
create index if not exists idx_boards_user on public.boards(user_id);
create index if not exists idx_boards_token on public.boards(public_token);

-- ── Métricas (snapshot por período) ───────────────────────────────────
-- Uma linha por board+period_date. Métricas em centavos quando monetário.
create table if not exists public.metric_entries (
  id uuid primary key default gen_random_uuid(),
  board_id uuid not null references public.boards(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  period_date date not null,
  mrr integer default 0,             -- receita recorrente mensal (centavos)
  active_customers integer default 0,
  new_customers integer default 0,
  churned_customers integer default 0,
  churned_mrr integer default 0,     -- receita perdida no período (centavos)
  expansion_mrr integer default 0,   -- upsell/expansão (centavos)
  marketing_spend integer default 0, -- p/ CAC (centavos)
  note text,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique (board_id, period_date)
);
create index if not exists idx_metrics_board_date on public.metric_entries(board_id, period_date);
create index if not exists idx_metrics_user on public.metric_entries(user_id);

-- ── RLS ───────────────────────────────────────────────────────────────
alter table public.profiles enable row level security;
alter table public.app_subscriptions enable row level security;
alter table public.boards enable row level security;
alter table public.metric_entries enable row level security;
alter table public.app_plans enable row level security;

drop policy if exists "own profile" on public.profiles;
create policy "own profile" on public.profiles for all using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "own sub" on public.app_subscriptions;
create policy "own sub" on public.app_subscriptions for select using (auth.uid() = user_id);

drop policy if exists "own boards" on public.boards;
create policy "own boards" on public.boards for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "own metrics" on public.metric_entries;
create policy "own metrics" on public.metric_entries for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "plans public read" on public.app_plans;
create policy "plans public read" on public.app_plans for select using (true);

-- ── Trigger: cria profile + subscription c/ trial 7 dias ──────────────
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name, plan_slug, trial_ends_at)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', ''), 'inicial', now() + interval '7 days')
  on conflict (id) do nothing;

  insert into public.app_subscriptions (user_id, plan_slug, status)
  values (new.id, 'inicial', 'trialing')
  on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ── Grants (evita 42501 no PostgREST via service_role) ────────────────
grant usage on schema public to service_role, anon, authenticated;
grant all on all tables in schema public to service_role;
grant select on public.app_plans to anon, authenticated;

-- ── Seed dos planos ───────────────────────────────────────────────────
insert into public.app_plans (slug, name, description, price_month, price_year, stripe_price_month, stripe_price_year, highlighted, sort_order, features, limits)
values
  ('inicial', 'Inicial', 'Validar / projeto pessoal', 0, 0, null, null, false, 0,
    '["1 painel","MRR, clientes ativos, novos clientes","Entrada manual de dados","Gráfico dos últimos 3 meses","Histórico de 30 dias","1 usuário"]'::jsonb,
    '{"boards":1,"history_days":30,"metrics":"basic","cohorts":false,"api":false,"export":[],"members":1,"public_link":false,"white_label":false}'::jsonb),
  ('starter', 'Starter', 'Indie hacker / 1 produto', 2900, 27800, 'price_1TlrKqJ6zI3LognzBHbfWF1Y', 'price_1TlrKqJ6zI3Lognz5SmkqXy7', false, 1,
    '["3 painéis","MRR, ARR, ARPU, churn, crescimento","Histórico de 12 meses","Metas e alertas","Exportar CSV","Comparativo entre períodos","Suporte por e-mail"]'::jsonb,
    '{"boards":3,"history_days":365,"metrics":"full","cohorts":false,"api":false,"export":["csv"],"members":1,"public_link":false,"white_label":false}'::jsonb),
  ('pro', 'Pro', 'Startup / PME em crescimento', 7900, 75800, 'price_1TlrKsJ6zI3Lognz2ZTF6aX8', 'price_1TlrKsJ6zI3LognzxEUATMZG', true, 2,
    '["10 painéis","LTV, CAC, payback, MRR por segmento","Cohorts de retenção","Histórico ilimitado","API de integração","Relatórios PDF + link público","5 membros","Alertas por e-mail","Suporte prioritário"]'::jsonb,
    '{"boards":10,"history_days":-1,"metrics":"advanced","cohorts":true,"api":true,"export":["csv","pdf"],"members":5,"public_link":true,"white_label":false}'::jsonb),
  ('enterprise', 'Enterprise', 'Portfólio / agência / equipe', 24900, 239000, 'price_1TlrKtJ6zI3LognzLLysJmJ2', 'price_1TlrKuJ6zI3LognzNMOlGsVD', false, 3,
    '["Painéis ilimitados","Membros ilimitados + permissões","Marca própria (white-label)","SSO e log de auditoria","Webhooks e API ampliada","Relatórios agendados","Gerente dedicado (SLA)"]'::jsonb,
    '{"boards":-1,"history_days":-1,"metrics":"advanced","cohorts":true,"api":true,"export":["csv","pdf"],"members":-1,"public_link":true,"white_label":true}'::jsonb)
on conflict (slug) do update set
  name = excluded.name, description = excluded.description,
  price_month = excluded.price_month, price_year = excluded.price_year,
  stripe_price_month = excluded.stripe_price_month, stripe_price_year = excluded.stripe_price_year,
  highlighted = excluded.highlighted, sort_order = excluded.sort_order,
  features = excluded.features, limits = excluded.limits;

notify pgrst, 'reload schema';
