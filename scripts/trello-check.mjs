// Confere a ligação com o Trello e descobre as listas do quadro, sem imprimir segredos.
// Uso: preencha TRELLO_API_KEY e TRELLO_TOKEN no .env.local e rode `npm run trello:check`.
import { readFileSync, writeFileSync } from "node:fs";

const ENV = ".env.local";
const BOARD_URL_ID = process.env.TRELLO_BOARD_SHORTLINK || "1ambE7yY"; // trello.com/b/<id>/...

const text = readFileSync(ENV, "utf8");
const get = (k) => (text.match(new RegExp(`^${k}=(.*)$`, "m"))?.[1] ?? "").trim().replace(/^["']|["']$/g, "");
const key = get("TRELLO_API_KEY");
const token = get("TRELLO_TOKEN");
if (!key || !token) {
  console.error("Faltam TRELLO_API_KEY e/ou TRELLO_TOKEN no .env.local.");
  process.exit(1);
}

const api = async (path, extra = "") => {
  const res = await fetch(`https://api.trello.com/1${path}?key=${key}&token=${token}${extra}`);
  if (!res.ok) throw new Error(`Trello respondeu ${res.status}: ${(await res.text()).slice(0, 120)}`);
  return res.json();
};

try {
  const me = await api("/members/me", "&fields=username,fullName");
  console.log(`ok  Chave e token aceitos (conta: ${me.username})`);
  const board = await api(`/boards/${BOARD_URL_ID}`, "&fields=name,url,id&lists=open&list_fields=name,id");
  console.log(`ok  Quadro: ${board.name}`);
  board.lists.forEach((l, i) => console.log(`    ${i + 1}. ${l.name}  [${l.id}]`));
  const setVar = (k, v) => {
    const t = readFileSync(ENV, "utf8");
    writeFileSync(ENV, new RegExp(`^${k}=`, "m").test(t) ? t.replace(new RegExp(`^${k}=.*$`, "m"), `${k}=${v}`) : `${t.replace(/\n*$/, "\n")}${k}=${v}\n`);
  };
  setVar("TRELLO_BOARD_ID", board.id);
  // Lista de entrada dos cartões: por padrão "Perfil Selecionado" (TRELLO_LIST_NAME muda).
  const alvo = process.env.TRELLO_LIST_NAME || "Perfil Selecionado";
  const lista = board.lists.find((l) => l.name.trim() === alvo);
  if (!lista) throw new Error(`Lista "${alvo}" não existe no quadro`);
  setVar("TRELLO_LIST_ID", lista.id);
  console.log(`ok  TRELLO_BOARD_ID e TRELLO_LIST_ID (${alvo}) gravados no .env.local`);
} catch (e) {
  console.error("Falhou:", e.message.replace(key, "<chave>").replace(token, "<token>"));
  process.exit(1);
}
