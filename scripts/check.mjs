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
  "NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY", "SUPABASE_SERVICE_ROLE_KEY", "SUPABASE_DB_URL",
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
