// Testa a regra de upsert do Code.gs com uma planilha simulada (sem Google).
// Uso: node integrations/google-sheets/test.mjs
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

const code = readFileSync(new URL("./apps-script/Code.gs", import.meta.url), "utf8");
const lib = new Function(`${code}; return { upsertLead_, COLUMNS };`)();

function fakeSheet() {
  const rows = [];
  return {
    rows,
    getLastRow: () => rows.length,
    appendRow: (r) => rows.push([...r]),
    getRange: (r, c, nr, nc) => ({
      getValues: () => Array.from({ length: nr }, (_, i) => Array.from({ length: nc }, (_, j) => rows[r - 1 + i]?.[c - 1 + j] ?? "")),
      setValues: (vals) => vals.forEach((v, i) => { rows[r - 1 + i] = [...v]; }),
    }),
  };
}

const s = fakeSheet();
lib.upsertLead_(s, { lead_id: "c1", fase: "Automação", instagram: "@ana", origem: "Material de IA", data: "01/12/2026" });
assert.equal(s.rows.length, 2, "cabeçalho mais uma linha");
assert.equal(s.rows[0][0], "lead_id");

lib.upsertLead_(s, { lead_id: "c1", fase: "Formulário", nome: "Ana", empresa: "Costa", whatsapp: "(11) 90000-0000", instagram: "" });
assert.equal(s.rows.length, 2, "mesmo lead atualiza a mesma linha");
const r = s.rows[1];
assert.equal(r[2], "Formulário");
assert.equal(r[3], "Ana");
assert.equal(r[9], "@ana", "campo vazio não apaga o valor existente");
assert.equal(r[11], "Material de IA");

lib.upsertLead_(s, { lead_id: "c2", fase: "Automação" });
assert.equal(s.rows.length, 3, "outro lead cria outra linha");
assert.throws(() => lib.upsertLead_(s, { fase: "x" }), /lead_id/);
console.log("ok: 5 verificações");
