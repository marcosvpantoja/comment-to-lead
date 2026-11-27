-- Rodar manualmente no SQL editor, trocando <APP_URL> e <CRON_SECRET>.
-- Não rodar via scripts/migrate.mjs.

-- ---------------------------------------------------------------------
-- Motor sem custo: pg_cron bate no endpoint de drenagem a cada minuto
-- (rede de segurança, já que o webhook também dispara o drain via after())
-- e no de renovação do token uma vez por semana, antes dos 60 dias vencerem.
-- ---------------------------------------------------------------------
create extension if not exists pg_cron;
create extension if not exists pg_net;

select cron.schedule(
  'drain-queue-every-minute',
  '* * * * *',
  $$
  select net.http_get(
    url := 'https://<APP_URL>/api/cron/drain?secret=<CRON_SECRET>'
  );
  $$
);

select cron.schedule(
  'refresh-instagram-token-weekly',
  '0 3 * * 1',
  $$
  select net.http_get(
    url := 'https://<APP_URL>/api/cron/refresh-token?secret=<CRON_SECRET>'
  );
  $$
);
