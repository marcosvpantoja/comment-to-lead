// Prepara o .env.local: copia o modelo e gera os segredos que o sistema precisa.
// Não sobrescreve nenhum valor já preenchido. Seguro para rodar de novo.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";

const target = new URL("../.env.local", import.meta.url);
const model = new URL("../.env.example", import.meta.url);

const text = existsSync(target) ? readFileSync(target, "utf8") : readFileSync(model, "utf8");
const lines = text.split("\n");

const generated = {
  SESSION_SECRET: () => randomBytes(32).toString("hex"),
  CRON_SECRET: () => randomBytes(24).toString("hex"),
  META_WEBHOOK_VERIFY_TOKEN: () => randomBytes(16).toString("hex"),
  ADMIN_PASSWORD: () => randomBytes(9).toString("base64url"),
};

const made = [];
const out = lines.map((line) => {
  const m = line.match(/^([A-Z_]+)=(.*)$/);
  if (!m) return line;
  const [, key, value] = m;
  if (value.trim() === "" && generated[key]) {
    const v = generated[key]();
    made.push([key, v]);
    return `${key}=${v}`;
  }
  return line;
});

writeFileSync(target, out.join("\n"));

console.log(".env.local pronto.");
if (made.length) {
  console.log("\nValores gerados agora:");
  for (const [k, v] of made) console.log(`  ${k}${k === "ADMIN_PASSWORD" ? `  =  ${v}   (é a senha do painel; guarde)` : ""}`);
}
console.log("\nAinda precisam ser preenchidos por você (ver INSTALL.md):");
const missing = out
  .map((l) => l.match(/^([A-Z_]+)=$/))
  .filter(Boolean)
  .map((m) => m[1]);
for (const k of missing) console.log(`  ${k}`);
console.log("\nDepois rode: npm run check");
