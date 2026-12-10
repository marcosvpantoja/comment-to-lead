import type { SupabaseClient } from "@supabase/supabase-js";
import { matchesKeyword } from "@/lib/match";
import { pushLeadToSheets } from "@/lib/sheets";
import { syncTrelloCard } from "@/lib/trello";
import { DEFAULT_FOLLOW_GATE_TEXT, DEFAULT_OPTIN_BUTTON_LABEL } from "@/lib/automationDefaults";
import type { Automation, Contact } from "@/lib/types";

const OPTIN_PREFIX = "OPTIN:";

async function upsertContact(
  supabase: SupabaseClient,
  igId: string,
  username?: string,
): Promise<{ contact: Contact; isNew: boolean }> {
  const { data: existing } = await supabase
    .from("contacts")
    .select("*")
    .eq("ig_id", igId)
    .maybeSingle();
  if (existing) return { contact: existing as Contact, isNew: false };

  const { data: created, error } = await supabase
    .from("contacts")
    .insert({ ig_id: igId, username })
    .select()
    .single();
  if (error) throw error;
  return { contact: created as Contact, isNew: true };
}

async function getActiveAutomations(
  supabase: SupabaseClient,
  trigger: "trigger_comment" | "trigger_story_reply" | "trigger_dm",
  mediaId?: string,
): Promise<Automation[]> {
  const { data, error } = await supabase
    .from("automations")
    .select("*, followups(*)")
    .eq("active", true)
    .eq(trigger, true);
  if (error) throw error;

  return ((data ?? []) as Automation[]).filter(
    (a) => !a.specific_media_id || a.specific_media_id === mediaId,
  );
}

/** Sem esse botão a pessoa nunca consegue confirmar o opt-in — a automação
 * fica presa na mensagem de boas-vindas pra sempre. Por isso sempre volta
 * algum rótulo, mesmo que dm_button_label esteja vazio (automação antiga/dado
 * inconsistente). */
function optinQuickReply(automation: Automation) {
  return {
    content_type: "text" as const,
    title: automation.dm_button_label?.trim() || DEFAULT_OPTIN_BUTTON_LABEL,
    payload: `${OPTIN_PREFIX}${automation.id}`,
  };
}

/** Cada quebra de linha vira uma mensagem separada na DM — imita alguém
 * mandando várias mensagens seguidas em vez de um bloco só de texto. Texto
 * vazio ainda gera 1 "linha" vazia, pra sempre existir pelo menos uma
 * mensagem (onde o anexo final, se houver, é preso). */
function splitIntoMessages(text: string): string[] {
  const lines = text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  return lines.length > 0 ? lines : [text.trim()];
}

/** Monta a lista de mensagens (uma por linha) de um envio — a última linha
 * carrega o anexo (quick_replies, botão de link etc.), quando existir. */
function buildMessages(
  text: string,
  attachLast?: (lastLine: string) => Record<string, unknown>,
): Record<string, unknown>[] {
  const lines = splitIntoMessages(text);
  return lines.map((line, i) =>
    i === lines.length - 1 && attachLast ? attachLast(line) : { text: line },
  );
}

/** DM de boas-vindas = sempre o texto do soft gate (pedido pra seguir). Não
 * há verificação real — o Instagram não permite checar programaticamente se
 * alguém te segue, então isso é só um reforço de copy antes do botão. */
function buildWelcomeText(automation: Automation) {
  return automation.follow_gate_text?.trim() || DEFAULT_FOLLOW_GATE_TEXT;
}

/** Anexa ?ref=<contact.id> no link — permite ligar, se o destino for um
 * formulário nosso (/f/[slug]), o lead capturado lá de volta a esse contato
 * do Instagram (etapa 1 -> etapa 2 do funil). Em links externos (Notion etc.)
 * o parâmetro é só ignorado, sem efeito colateral. */
function withRef(url: string, contactId: string): string {
  try {
    const withParam = new URL(url);
    withParam.searchParams.set("ref", contactId);
    return withParam.toString();
  } catch {
    return url;
  }
}

/** Retorna uma função que prende um botão de link na última linha de uma
 * mensagem — usado tanto na mensagem de link da automação quanto num
 * lembrete com seu próprio botão (opcional, independente do link principal).
 * Sem link/rótulo preenchidos, vira texto simples. */
function linkButtonAttacher(
  rawUrl: string | null,
  buttonLabel: string | null,
  contactId: string,
) {
  const url = rawUrl ? withRef(rawUrl, contactId) : rawUrl;
  if (url && buttonLabel) {
    return (text: string) => ({
      attachment: {
        type: "template" as const,
        payload: {
          template_type: "button" as const,
          text,
          buttons: [{ type: "web_url" as const, url, title: buttonLabel }],
        },
      },
    });
  }
  return (text: string) => ({ text });
}

/** Evento "comments": comentário em post/reels que casa a palavra-chave. */
export async function handleCommentChange(
  supabase: SupabaseClient,
  value: {
    id?: string;
    text?: string;
    from?: { id?: string; username?: string };
    media?: { id?: string };
  },
) {
  const commentId = value?.id;
  const fromId = value?.from?.id;
  if (!commentId || !fromId) return;

  // Nunca reagir a comentário da própria conta: a resposta pública que o sistema posta
  // chega de volta pelo webhook como um comentário novo e, com "Qualquer comentário"
  // (ou palavra-chave repetida no texto), disparava outra resposta, em laço.
  const { data: cfg } = await supabase.from("config").select("ig_user_id").eq("id", true).maybeSingle();
  if (cfg?.ig_user_id && fromId === cfg.ig_user_id) return;

  const automations = await getActiveAutomations(
    supabase,
    "trigger_comment",
    value?.media?.id,
  );
  const matched = automations.find((a) =>
    matchesKeyword(value?.text, a.keywords, a.match_type),
  );
  if (!matched) return;

  const { contact, isNew } = await upsertContact(supabase, fromId, value?.from?.username);

  if (isNew) {
    await pushLeadToSheets({
      lead_id: contact.id,
      fase: "Automação",
      instagram: contact.username ? `@${contact.username}` : null,
      origem: matched.name,
    });
    await syncTrelloCard(supabase, contact.id, {
      lead_id: contact.id,
      fase: "Automação",
      instagram: contact.username ? `@${contact.username}` : null,
      origem: matched.name,
    });
  }

  // Resposta privada: fura a janela de 24h, 1 vez por comentário (índice único cuida do dedup).
  // 1 linha só de queue mesmo com várias mensagens (o índice de dedup é por comment_id).
  await supabase.from("queue").insert({
    contact_id: contact.id,
    automation_id: matched.id,
    kind: "private_reply",
    comment_id: commentId,
    payload: {
      recipient: { comment_id: commentId },
      messages: buildMessages(buildWelcomeText(matched), (line) => ({
        text: line,
        quick_replies: [optinQuickReply(matched)],
      })),
    },
  });

  if (matched.public_reply_enabled && matched.public_replies?.length) {
    const text =
      matched.public_replies[
        Math.floor(Math.random() * matched.public_replies.length)
      ];
    await supabase.from("queue").insert({
      contact_id: contact.id,
      automation_id: matched.id,
      kind: "public_reply",
      comment_id: commentId,
      payload: { comment_id: commentId, message: text },
    });
  }
}

/** Evento "messages": DM comum, resposta a story, ou toque no botão de opt-in. */
export async function handleMessagingEvent(
  supabase: SupabaseClient,
  msg: {
    sender?: { id?: string };
    message?: {
      text?: string;
      quick_reply?: { payload?: string };
      reply_to?: { story?: unknown };
      is_echo?: boolean;
    };
  },
) {
  const senderId = msg?.sender?.id;
  // is_echo: mensagens enviadas pela própria conta (ex.: pelo painel) ecoam de volta pelo webhook.
  if (!senderId || msg?.message?.is_echo) return;

  const { contact, isNew } = await upsertContact(supabase, senderId);
  const quickReplyPayload = msg?.message?.quick_reply?.payload;

  // 1) Opt-in: pessoa tocou no botão -> abre a janela de 24h e agenda os follow-ups.
  if (quickReplyPayload?.startsWith(OPTIN_PREFIX)) {
    const automationId = quickReplyPayload.slice(OPTIN_PREFIX.length);
    const { data: automation } = await supabase
      .from("automations")
      .select("*, followups(*)")
      .eq("id", automationId)
      .maybeSingle();
    if (!automation) return;

    await supabase
      .from("contacts")
      .update({
        last_user_reply_at: new Date().toISOString(),
        last_automation_id: automation.id,
      })
      .eq("id", contact.id);

    // Cada "delay_minutes" conta a partir do passo anterior, não do opt-in —
    // por isso acumula: lembrete 1 em 1h + lembrete 2 em 1h = envia às 1h e 2h,
    // nunca os dois juntos na mesma hora.
    const orderedFollowups = [...((automation as Automation).followups ?? [])].sort(
      (a, b) => a.step_order - b.step_order,
    );
    let cumulativeMinutes = 0;
    for (const followup of orderedFollowups) {
      cumulativeMinutes += followup.delay_minutes;
      const scheduledAt = Date.now() + cumulativeMinutes * 60_000;

      const messages =
        followup.kind === "link_message"
          ? buildMessages(
              (automation as Automation).link_text ?? "",
              linkButtonAttacher(
                (automation as Automation).link_url,
                (automation as Automation).link_button_label,
                contact.id,
              ),
            )
          : buildMessages(
              followup.text ?? "",
              linkButtonAttacher(followup.link_url, followup.link_button_label, contact.id),
            );

      await supabase.from("queue").insert({
        contact_id: contact.id,
        automation_id: automation.id,
        followup_id: followup.id,
        kind: followup.kind,
        scheduled_at: new Date(scheduledAt).toISOString(),
        payload: { recipient: { id: senderId }, messages },
      });
    }
    return;
  }

  // Qualquer outra resposta da pessoa também reabre a janela de 24h.
  await supabase
    .from("contacts")
    .update({ last_user_reply_at: new Date().toISOString() })
    .eq("id", contact.id);

  // 2) Resposta a story ou DM direta com a palavra-chave -> manda a DM de boas-vindas na hora
  //    (permitido porque a conversa já está aberta).
  const isStoryReply = Boolean(msg?.message?.reply_to?.story);
  const trigger = isStoryReply ? "trigger_story_reply" : "trigger_dm";
  const automations = await getActiveAutomations(supabase, trigger);
  const matched = automations.find((a) =>
    matchesKeyword(msg?.message?.text, a.keywords, a.match_type),
  );
  if (!matched) return;

  if (isNew) {
    await pushLeadToSheets({
      lead_id: contact.id,
      fase: "Automação",
      instagram: contact.username ? `@${contact.username}` : null,
      origem: matched.name,
    });
    await syncTrelloCard(supabase, contact.id, {
      lead_id: contact.id,
      fase: "Automação",
      instagram: contact.username ? `@${contact.username}` : null,
      origem: matched.name,
    });
  }

  await supabase.from("queue").insert({
    contact_id: contact.id,
    automation_id: matched.id,
    kind: "welcome_dm",
    payload: {
      recipient: { id: senderId },
      messages: buildMessages(buildWelcomeText(matched), (line) => ({
        text: line,
        quick_replies: [optinQuickReply(matched)],
      })),
    },
  });
}
