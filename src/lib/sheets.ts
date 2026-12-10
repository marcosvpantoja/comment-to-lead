export interface LeadSheetPayload {
  /** Identificador estável do lead ao longo da jornada (contact.id quando
   * veio de automação, ou o id do próprio funnel_lead como fallback) —
   * é a chave que o Apps Script deve usar pra achar/atualizar a linha. */
  lead_id: string;
  fase: "Automação" | "Formulário";
  nome?: string | null;
  empresa?: string | null;
  faturamento?: string | null;
  email?: string | null;
  ia?: string | null;
  whatsapp?: string | null;
  instagram?: string | null;
  agendamento?: string;
  origem?: string;
}

/** Replica o estado do lead pra planilha (Apps Script), se configurado.
 * Nunca lança — chamado de fluxos que não devem falhar por causa disso
 * (webhook do Instagram, submissão do formulário). */
export async function pushLeadToSheets(payload: LeadSheetPayload) {
  const endpoint = process.env.GOOGLE_SHEETS_ENDPOINT;
  if (!endpoint) return;

  try {
    await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, data: new Date().toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" }) }),
    });
  } catch (err) {
    console.error("Erro enviando lead pro Sheets:", err);
  }
}
