-- Schema do app de automação de Instagram (comentário/story -> DM)
-- Roda inteiro no servidor via service role key. RLS ligado, sem políticas
-- (nenhum acesso direto do navegador é permitido).

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------
-- config: linha única com o token e os dados da conta do Instagram
-- ---------------------------------------------------------------------
create table if not exists config (
  id boolean primary key default true,
  ig_user_id text,
  ig_username text,
  profile_picture_url text,
  access_token text,
  token_expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint config_singleton check (id)
);

-- ---------------------------------------------------------------------
-- automations: as regras que eu configuro no painel
-- ---------------------------------------------------------------------
create table if not exists automations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  active boolean not null default true,

  -- gatilhos
  trigger_comment boolean not null default false,
  trigger_story_reply boolean not null default false,
  trigger_dm boolean not null default false,

  -- palavra-chave
  keywords text[] not null default '{}',
  match_type text not null default 'contains'
    check (match_type in ('contains', 'exact', 'any')),

  -- opcional: restringe a automação a um post/reel específico
  specific_media_id text,

  -- resposta pública no comentário (opcional, sorteia entre variações)
  public_reply_enabled boolean not null default false,
  public_replies text[] not null default '{}',

  -- DM de boas-vindas / resposta privada
  dm_welcome_text text,
  dm_button_label text,

  -- soft gate: pede pra seguir antes do link (não verificado, só reforço no texto)
  require_follow boolean not null default false,
  follow_gate_text text,

  -- link enviado após o opt-in (toque no botão)
  link_text text,
  link_button_label text,
  link_url text,

  -- lembrete
  reminder_text text,
  reminder_delay_minutes int not null default 60,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- migração pra instalações existentes (create table if not exists acima não
-- adiciona colunas em tabela já criada)
alter table automations add column if not exists require_follow boolean not null default false;
alter table automations add column if not exists follow_gate_text text;

-- ---------------------------------------------------------------------
-- followups: sequência de envio derivada de cada automação
-- (gerado/atualizado junto com a automação: passo 1 = link, passo 2 = lembrete)
-- ---------------------------------------------------------------------
create table if not exists followups (
  id uuid primary key default gen_random_uuid(),
  automation_id uuid not null references automations(id) on delete cascade,
  step_order int not null,
  kind text not null check (kind in ('link_message', 'reminder')),
  delay_minutes int not null default 0,
  -- texto próprio de cada lembrete (kind = 'reminder'); permite N lembretes por
  -- automação, cada um com seu prazo (o link_message usa automations.link_text)
  text text,
  -- botão de link próprio e opcional do lembrete (independente do link_url da
  -- automação) — sem os dois preenchidos, o lembrete vai só como texto
  link_button_label text,
  link_url text,
  created_at timestamptz not null default now(),
  unique (automation_id, step_order)
);

-- migração pra instalações existentes
alter table followups add column if not exists text text;
alter table followups drop column if exists include_link_button;
alter table followups add column if not exists link_button_label text;
alter table followups add column if not exists link_url text;

-- backfill: instalações antigas guardavam o texto do (único) lembrete em
-- automations.reminder_text — copia pra cá antes de aposentar essa coluna
update followups f
set text = a.reminder_text
from automations a
where f.automation_id = a.id
  and f.kind = 'reminder'
  and f.text is null
  and a.reminder_text is not null;

-- ---------------------------------------------------------------------
-- contacts: cada pessoa que já interagiu, e a janela de 24h
-- ---------------------------------------------------------------------
create table if not exists contacts (
  id uuid primary key default gen_random_uuid(),
  ig_id text not null unique,
  username text,
  first_contact_at timestamptz not null default now(),
  last_user_reply_at timestamptz,
  last_automation_id uuid references automations(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
-- Cartão do Trello deste contato (um por pessoa). Opcional: só preenchido com Trello ligado.
alter table contacts add column if not exists trello_card_id text;

-- ---------------------------------------------------------------------
-- queue: fila de envio com trava atômica
-- ---------------------------------------------------------------------
create table if not exists queue (
  id uuid primary key default gen_random_uuid(),
  contact_id uuid not null references contacts(id) on delete cascade,
  automation_id uuid references automations(id) on delete set null,
  followup_id uuid references followups(id) on delete set null,

  kind text not null check (
    kind in ('private_reply', 'welcome_dm', 'link_message', 'reminder', 'public_reply')
  ),
  payload jsonb not null default '{}',

  -- dedup da resposta privada: 1 por comentário, válida por até 7 dias
  comment_id text,

  status text not null default 'pending'
    check (status in ('pending', 'sending', 'sent', 'failed', 'skipped')),
  scheduled_at timestamptz not null default now(),
  claimed_at timestamptz,
  attempts int not null default 0,
  last_error text,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists queue_comment_dedup
  on queue (comment_id)
  where comment_id is not null and kind = 'private_reply';

create index if not exists queue_pending_idx
  on queue (status, scheduled_at)
  where status = 'pending';

-- ---------------------------------------------------------------------
-- funnels: link público de qualificação (chat) -> redireciona pro destino
-- ---------------------------------------------------------------------
create table if not exists funnels (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  destination_url text not null,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Atendente do chat de qualificação, configurável por funil (vazio = saudação neutra).
alter table funnels add column if not exists agent_name text;
alter table funnels add column if not exists agent_company text;
alter table funnels add column if not exists agent_photo_url text;

create table if not exists funnel_leads (
  id uuid primary key default gen_random_uuid(),
  funnel_id uuid not null references funnels(id) on delete cascade,
  -- contato do Instagram que originou esse lead, quando veio de uma automação
  -- (link com ?ref=<contact.id>) — permite ligar etapa 1 (automação) com
  -- etapa 2 (formulário) pro mesmo lead.
  contact_id uuid references contacts(id) on delete set null,
  nome text not null,
  empresa text,
  faturamento text,
  email text,
  ia text,
  whatsapp text,
  created_at timestamptz not null default now()
);

create index if not exists funnel_leads_funnel_id_idx on funnel_leads (funnel_id);

-- migração pra instalações existentes (precisa vir antes do índice abaixo,
-- que referencia a coluna)
alter table funnel_leads add column if not exists contact_id uuid references contacts(id) on delete set null;

create index if not exists funnel_leads_contact_id_idx on funnel_leads (contact_id);

-- capture_page_visits: etapa 3 do funil (acessos na página de captura,
-- site de captura) — gravado via POST público em /api/track/capture-page-visit,
-- sem autenticação (chamado direto do browser de outro domínio).
create table if not exists capture_page_visits (
  id uuid primary key default gen_random_uuid(),
  path text,
  referrer text,
  created_at timestamptz not null default now()
);

create index if not exists capture_page_visits_created_at_idx on capture_page_visits (created_at);

-- RLS ligado, sem políticas: só a service role (server) acessa — mesma
-- postura do resto do schema. Diferente do app de origem, aqui nenhuma
-- leitura/escrita acontece direto do browser (nem a página pública /f/[slug]
-- nem o beacon de /api/track — os dois passam por rotas do servidor).
alter table funnels enable row level security;
alter table funnel_leads enable row level security;
alter table capture_page_visits enable row level security;

-- ---------------------------------------------------------------------
-- events: log bruto de tudo que chega no webhook
-- ---------------------------------------------------------------------
create table if not exists events (
  id uuid primary key default gen_random_uuid(),
  event_type text not null,
  raw jsonb not null,
  processed boolean not null default false,
  error text,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- claim_queue_batch: trava atômica da fila (SKIP LOCKED evita disputa
-- entre o drain disparado pelo webhook e o pg_cron rodando ao mesmo tempo)
-- ---------------------------------------------------------------------
create or replace function claim_queue_batch(p_limit int)
returns setof queue
language plpgsql
as $$
begin
  return query
    update queue
    set status = 'sending', claimed_at = now(), updated_at = now()
    where id in (
      select id from queue
      where status = 'pending' and scheduled_at <= now()
      order by scheduled_at
      limit p_limit
      for update skip locked
    )
    returning *;
end;
$$;

-- ---------------------------------------------------------------------
-- RLS ligado, sem políticas: só a service role (server) acessa
-- ---------------------------------------------------------------------
alter table config enable row level security;
alter table automations enable row level security;
alter table followups enable row level security;
alter table contacts enable row level security;
alter table queue enable row level security;
alter table events enable row level security;

-- ---------------------------------------------------------------------
-- Como o projeto foi criado com "Automatically expose new tables"
-- desligado, a service_role também não recebe privilégios por padrão
-- (RLS continua sendo a barreira real; isso só libera o SELECT/INSERT/etc
-- em nível de SQL pra role que o servidor usa).
-- ---------------------------------------------------------------------
grant usage on schema public to service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant all on sequences to service_role;
alter default privileges in schema public grant execute on functions to service_role;

-- Agendamentos (pg_cron) ficam em supabase/cron.sql: rodar à parte, uma vez,
-- com a URL do app e o CRON_SECRET reais (nunca versionados).
