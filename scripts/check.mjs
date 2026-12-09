// Verifica se a instalação está completa. Só lê; não altera nada.
// Uso: npm run check          (usa .env.local)
//      npm run check -- --app https://SEU-APP.vercel.app   (confere o app publicado)
import { existsSync, readFileSync } from "node:fs";
import { Client } from "pg";

const envFile = new URL("../.env.local", import.meta.url);
if (existsSync(envFile)) {
  for (const line of readFileSync(envFile, "utf8").split("\n")) {
    const m = line.match(/^([A-Z_]+)=(.*)$/);
    if (m && m[2] && !process.env[m[1]]) process.env[m[1]] = m[2];
  }
}

const REQUIRED = [
  "NEXT_PUBLIC_SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY", "SUPABASE_DB_URL",
  "ADMIN_PASSWORD", "SESSION_SECRET", "CRON_SECRET",
  "INSTAGRAM_APP_ID", "INSTAGRAM_APP_SECRET", "INSTAGRAM_REDIRECT_URI", "META_WEBHOOK_VERIFY_TOKEN",
  "CONTACT_EMAIL", "CAPTURE_SITE_URL",
];
const OPTIONAL = ["GROQ_API_KEY", "GOOGLE_SHEETS_ENDPOINT"];

let failed = 0;
const ok = (m) => console.log(`  ok   ${m}`);
const bad = (m, fix) => { failed++; console.log(`  FALTA ${m}${fix ? `\n        -> ${fix}` : ""}`); };

console.log("Node");
const [major, minor] = process.versions.node.split(".").map(Number);
(major > 20 || (major === 20 && minor >= 9)) ? ok(`Node ${process.versions.node}`) : bad(`Node ${process.versions.node}`, "instale Node 20.9 ou superior");

console.log("\nVariáveis obrigatórias");
for (const k of REQUIRED) process.env[k] ? ok(k) : bad(k, "preencha no .env.local (e na Vercel)");
console.log("\nVariáveis opcionais");
for (const k of OPTIONAL) console.log(`  ${process.env[k] ? "ok  " : "vazia"} ${k}`);

console.log("\nSupabase (API)");
if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
  try {
    const r = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/config?select=id&limit=1`, {
      headers: { apikey: process.env.SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}` },
    });
    if (r.ok) ok("URL e chave service role aceitas");
    else if (r.status === 404) bad("API respondeu, mas a tabela config não existe", "rode: npm run migrate");
    else bad(`API respondeu ${r.status}`, "confira NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY (a chave service_role, não a anon)");
  } catch (e) {
    bad(`API inacessível (${e.message})`, "confira NEXT_PUBLIC_SUPABASE_URL");
  }
} else {
  bad("URL ou chave service role vazias");
}

console.log("\nBanco");
if (process.env.SUPABASE_DB_URL) {
  const c = new Client({ connectionString: process.env.SUPABASE_DB_URL });
  try {
    await c.connect();
    ok("conexão com o Postgres");
    const { rows } = await c.query("select table_name from information_schema.tables where table_schema='public'");
    const have = new Set(rows.map((r) => r.table_name));
    for (const t of ["config", "automations", "followups", "contacts", "queue", "funnels", "funnel_leads", "events"])
      have.has(t) ? ok(`tabela ${t}`) : bad(`tabela ${t}`, "rode: npm run migrate");
    const ext = await c.query("select extname from pg_extension where extname in ('pg_cron','pg_net')");
    const names = new Set(ext.rows.map((r) => r.extname));
    for (const e of ["pg_cron", "pg_net"]) names.has(e) ? ok(`extensão ${e}`) : bad(`extensão ${e}`, "rode supabase/cron.sql no SQL Editor do Supabase");
    const jobs = await c.query("select jobname from cron.job").catch(() => ({ rows: [] }));
    const j = new Set(jobs.rows.map((r) => r.jobname));
    for (const n of ["drain-queue-every-minute", "refresh-instagram-token-weekly"])
      j.has(n) ? ok(`agendamento ${n}`) : bad(`agendamento ${n}`, "rode supabase/cron.sql no SQL Editor do Supabase");
    const cfg = await c.query("select ig_username from config where id = true").catch(() => ({ rows: [] }));
    cfg.rows[0]?.ig_username ? ok(`Instagram conectado: @${cfg.rows[0].ig_username}`) : bad("Instagram ainda não conectado", "entre no painel e use \"Conectar Instagram\"");
  } catch (e) {
    bad(`conexão com o Postgres (${e.message})`, "confira SUPABASE_DB_URL");
  } finally {
    await c.end().catch(() => {});
  }
} else {
  bad("SUPABASE_DB_URL vazia");
}

console.log("\nPlanilha (opcional)");
if (process.env.GOOGLE_SHEETS_ENDPOINT) {
  try {
    const r = await fetch(process.env.GOOGLE_SHEETS_ENDPOINT, { redirect: "follow" });
    const j = await r.json().catch(() => null);
    j?.ok ? ok(`Apps Script responde (versão ${j.version ?? "desconhecida"})`) : bad("Apps Script não respondeu como esperado", "veja integrations/google-sheets/README.md");
  } catch (e) {
    bad(`Apps Script inacessível (${e.message})`);
  }
} else {
  console.log("  vazia GOOGLE_SHEETS_ENDPOINT (leads só no banco)");
}

if (process.argv.includes("--meta") && process.env.SUPABASE_DB_URL) {
  console.log("\nMeta / Instagram");
  const c = new Client({ connectionString: process.env.SUPABASE_DB_URL });
  try {
    await c.connect();
    const { rows } = await c.query("select ig_user_id, ig_username, access_token, token_expires_at from config where id = true");
    const cfg = rows[0];
    if (!cfg?.access_token) {
      bad("nenhuma conta conectada", "no painel, Dashboard > Conectar Instagram");
    } else {
      const G = "https://graph.instagram.com/v25.0";
      const me = await fetch(`${G}/me?fields=user_id,username&access_token=${encodeURIComponent(cfg.access_token)}`);
      me.ok ? ok(`token válido para @${cfg.ig_username}`) : bad(`token recusado pela Meta (${me.status})`, "reconecte pelo Dashboard");
      const days = cfg.token_expires_at ? Math.round((new Date(cfg.token_expires_at) - Date.now()) / 86400000) : null;
      days === null ? bad("sem data de expiração do token") : days > 7 ? ok(`token expira em ${days} dias (renovado toda semana pelo agendador)`) : bad(`token expira em ${days} dias`, "confira o agendamento refresh-instagram-token-weekly");
      const sub = await fetch(`${G}/${cfg.ig_user_id}/subscribed_apps?access_token=${encodeURIComponent(cfg.access_token)}`);
      const sj = await sub.json().catch(() => ({}));
      const fields = (sj.data ?? []).flatMap((a) => a.subscribed_fields ?? []);
      ["comments", "messages"].forEach((f) => fields.includes(f) ? ok(`webhook assinado: ${f}`) : bad(`webhook não assinado: ${f}`, "reconecte pelo Dashboard, que assina os eventos"));
    }
  } catch (e) {
    bad(`falha ao checar a Meta (${e.message})`);
  } finally {
    await c.end().catch(() => {});
  }
}

const appArg = process.argv.indexOf("--app");
const app = appArg > -1 ? process.argv[appArg + 1] : null;
if (app) {
  console.log(`\nApp publicado (${app})`);
  try {
    const login = await fetch(`${app}/login`);
    login.ok ? ok("/login responde") : bad(`/login respondeu ${login.status}`);
    const token = process.env.META_WEBHOOK_VERIFY_TOKEN ?? "";
    const wh = await fetch(`${app}/api/webhook?hub.mode=subscribe&hub.verify_token=${encodeURIComponent(token)}&hub.challenge=ok123`);
    (await wh.text()) === "ok123" ? ok("webhook responde ao desafio da Meta") : bad("webhook não respondeu ao desafio", "confira META_WEBHOOK_VERIFY_TOKEN na Vercel");
    const cron = await fetch(`${app}/api/cron/drain?secret=${encodeURIComponent(process.env.CRON_SECRET ?? "")}`);
    cron.ok ? ok("agendador autorizado") : bad(`agendador respondeu ${cron.status}`, "CRON_SECRET da Vercel diferente do local");
  } catch (e) {
    bad(`app inacessível (${e.message})`);
  }
}

console.log(failed ? `\n${failed} pendência(s).` : "\nTudo certo.");
process.exit(failed ? 1 : 0);
