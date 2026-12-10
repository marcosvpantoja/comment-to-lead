import type { SupabaseClient } from "@supabase/supabase-js";
import type { LeadSheetPayload } from "@/lib/sheets";

const API = "https://api.trello.com/1";

function config() {
  const key = process.env.TRELLO_API_KEY;
  const token = process.env.TRELLO_TOKEN;
  const listId = process.env.TRELLO_LIST_ID;
  return key && token && listId ? { key, token, listId } : null;
}

/** Título como no processo comercial: "Nome (@instagram) — Empresa"; antes do formulário, só o @. */
function cardTitle(p: LeadSheetPayload) {
  const insta = p.instagram || "";
  const quem = p.nome || insta || "Lead sem nome";
  const comInsta = p.nome && insta ? `${quem} (${insta})` : quem;
  return p.empresa ? `${comInsta} — ${p.empresa}` : comInsta;
}

/** Descrição: um campo por parágrafo, só os preenchidos. */
function cardDesc(p: LeadSheetPayload) {
  const data = new Date().toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" });
  const campos: [string, string | null | undefined][] = [
    ["Fase", p.fase],
    ["Data", data],
    ["Nome", p.nome],
    ["Empresa", p.empresa],
    ["Faturamento", p.faturamento],
    ["E-mail", p.email],
    ["IA", p.ia],
    ["WhatsApp", p.whatsapp],
    ["Instagram", p.instagram],
    ["Agendamento", p.agendamento],
    ["Origem", p.origem],
  ];
  return campos
    .filter(([, v]) => v)
    .map(([k, v]) => `**${k}:** ${v}`)
    .join("\n\n");
}

/**
 * Mantém UM cartão por pessoa no quadro do Trello: cria quando o contato aparece
 * (comentário ou DM) e atualiza o mesmo cartão quando o formulário é concluído.
 * O vínculo fica em contacts.trello_card_id. Nunca lança: não pode derrubar o
 * webhook nem o envio do formulário.
 */
export async function syncTrelloCard(
  supabase: SupabaseClient,
  contactId: string | null,
  payload: LeadSheetPayload,
) {
  const cfg = config();
  if (!cfg) return;
  const auth = `key=${cfg.key}&token=${cfg.token}`;

  try {
    let cardId: string | null = null;
    if (contactId) {
      const { data } = await supabase.from("contacts").select("trello_card_id").eq("id", contactId).maybeSingle();
      cardId = data?.trello_card_id ?? null;
    }

    const fields = new URLSearchParams({ name: cardTitle(payload), desc: cardDesc(payload) });

    if (cardId) {
      const res = await fetch(`${API}/cards/${cardId}?${auth}`, { method: "PUT", body: fields });
      if (res.ok) return;
      if (res.status !== 404) throw new Error(`Trello ${res.status}`);
      // O cartão foi apagado no Trello: cria outro abaixo.
    }

    const res = await fetch(`${API}/cards?${auth}`, {
      method: "POST",
      body: new URLSearchParams({ idList: cfg.listId, pos: "top", ...Object.fromEntries(fields) }),
    });
    if (!res.ok) throw new Error(`Trello ${res.status}`);
    const card = (await res.json()) as { id: string };
    if (contactId) await supabase.from("contacts").update({ trello_card_id: card.id }).eq("id", contactId);
  } catch (err) {
    console.error("Erro enviando lead pro Trello:", err instanceof Error ? err.message : err);
  }
}
