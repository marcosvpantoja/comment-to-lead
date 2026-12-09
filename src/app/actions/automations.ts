"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase";
import { isDemo, demoStore, demoAutomationStats } from "@/lib/demo";
import type { Automation } from "@/lib/types";
import type { MatchType } from "@/lib/match";

export async function listAutomations(): Promise<Automation[]> {
  if (isDemo()) return demoStore().automations;
  const supabase = supabaseAdmin();
  const { data, error } = await supabase
    .from("automations")
    .select("*, followups(*)")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data as Automation[];
}

export interface AutomationStats {
  comments: number;
  clicks: number;
}

/** Comentários respondidos e cliques no botão (opt-in), por automação — pra mostrar no card. */
export async function getAutomationStats(): Promise<Record<string, AutomationStats>> {
  if (isDemo()) return demoAutomationStats;
  const supabase = supabaseAdmin();
  const { data, error } = await supabase
    .from("queue")
    .select("automation_id, kind, status")
    .in("kind", ["private_reply", "link_message"]);
  if (error) throw error;

  const stats: Record<string, AutomationStats> = {};
  for (const row of data ?? []) {
    if (!row.automation_id || row.status !== "sent") continue;
    const entry = (stats[row.automation_id] ??= { comments: 0, clicks: 0 });
    if (row.kind === "private_reply") entry.comments += 1;
    if (row.kind === "link_message") entry.clicks += 1;
  }
  return stats;
}

export async function getAutomation(id: string): Promise<Automation | null> {
  if (isDemo()) return demoStore().automations.find((a) => a.id === id) ?? null;
  const supabase = supabaseAdmin();
  const { data } = await supabase
    .from("automations")
    .select("*, followups(*)")
    .eq("id", id)
    .maybeSingle();
  return data as Automation | null;
}

function parseAutomationForm(formData: FormData) {
  const keywords = String(formData.get("keywords") ?? "")
    .split(",")
    .map((k) => k.trim())
    .filter(Boolean);
  const publicReplies = String(formData.get("public_replies") ?? "")
    .split("\n")
    .map((k) => k.trim())
    .filter(Boolean);

  return {
    name: String(formData.get("name") ?? "").trim(),
    active: formData.get("active") === "on",
    trigger_comment: formData.get("trigger_comment") === "on",
    trigger_story_reply: formData.get("trigger_story_reply") === "on",
    trigger_dm: formData.get("trigger_dm") === "on",
    keywords,
    match_type: String(formData.get("match_type") ?? "contains") as MatchType,
    specific_media_id: String(formData.get("specific_media_id") ?? "") || null,
    public_reply_enabled: formData.get("public_reply_enabled") === "on",
    public_replies: publicReplies,
    dm_welcome_text: String(formData.get("dm_welcome_text") ?? "") || null,
    dm_button_label: String(formData.get("dm_button_label") ?? "") || null,
    require_follow: formData.get("require_follow") === "on",
    follow_gate_text: String(formData.get("follow_gate_text") ?? "") || null,
    link_text: String(formData.get("link_text") ?? "") || null,
    link_button_label: String(formData.get("link_button_label") ?? "") || null,
    link_url: String(formData.get("link_url") ?? "") || null,
  };
}

interface ReminderInput {
  text: string;
  delay_minutes: number;
  link_button_label: string | null;
  link_url: string | null;
}

/** Lê os lembretes do campo oculto "reminders_json" (JSON serializado pelo
 * RemindersEditor no client) — evita depender de campos paralelos por índice,
 * que desalinham fácil quando um lembrete no meio é removido. Descarta
 * lembretes sem texto e força pelo menos 1 minuto de prazo. Botão de link é
 * opcional: só vira botão de verdade se os dois campos (rótulo e URL)
 * estiverem preenchidos — meio-preenchido vira texto simples. */
function parseReminders(formData: FormData): ReminderInput[] {
  const raw = String(formData.get("reminders_json") ?? "[]");
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(parsed)) return [];

  return parsed
    .map((r) => {
      const text = String(r?.text ?? "").trim();
      const days = Number(r?.delayDays) || 0;
      const hours = Number(r?.delayHours) || 0;
      const minutes = Number(r?.delayMinutes) || 0;
      const delay_minutes = Math.max(1, Math.round(days * 1440 + hours * 60 + minutes));
      const linkButtonLabel = String(r?.linkButtonLabel ?? "").trim();
      const linkUrl = String(r?.linkUrl ?? "").trim();
      const hasButton = linkButtonLabel.length > 0 && linkUrl.length > 0;
      return {
        text,
        delay_minutes,
        link_button_label: hasButton ? linkButtonLabel : null,
        link_url: hasButton ? linkUrl : null,
      };
    })
    .filter((r) => r.text.length > 0);
}

async function syncFollowups(automationId: string, reminders: ReminderInput[]) {
  const supabase = supabaseAdmin();
  await supabase.from("followups").delete().eq("automation_id", automationId);
  // O Supabase preenche com null (não com o default da coluna) quando um
  // objeto do lote não tem uma chave que outro tem — por isso o link_message
  // também precisa declarar link_button_label/link_url explicitamente.
  const { error } = await supabase.from("followups").insert([
    {
      automation_id: automationId,
      step_order: 1,
      kind: "link_message",
      delay_minutes: 0,
      link_button_label: null,
      link_url: null,
    },
    ...reminders.map((r, i) => ({
      automation_id: automationId,
      step_order: i + 2,
      kind: "reminder",
      delay_minutes: r.delay_minutes,
      text: r.text,
      link_button_label: r.link_button_label,
      link_url: r.link_url,
    })),
  ]);
  if (error) throw error;
}

export async function createAutomation(formData: FormData) {
  if (isDemo()) {
    const v = parseAutomationForm(formData);
    demoStore().automations.unshift({ ...v, id: `a${Date.now()}`, created_at: new Date().toISOString(), updated_at: new Date().toISOString(), followups: [] } as unknown as Automation);
    revalidatePath("/automations");
    redirect("/automations");
  }
  const supabase = supabaseAdmin();
  const values = parseAutomationForm(formData);
  const { data, error } = await supabase
    .from("automations")
    .insert(values)
    .select()
    .single();
  if (error) throw error;
  await syncFollowups(data.id, parseReminders(formData));
  revalidatePath("/automations");
  revalidatePath("/");
  redirect("/automations");
}

export async function updateAutomation(id: string, formData: FormData) {
  if (isDemo()) {
    const v = parseAutomationForm(formData);
    const list = demoStore().automations;
    const i = list.findIndex((a) => a.id === id);
    if (i >= 0) list[i] = { ...list[i], ...v } as unknown as Automation;
    revalidatePath("/automations");
    redirect("/automations");
  }
  const supabase = supabaseAdmin();
  const values = parseAutomationForm(formData);
  const { error } = await supabase
    .from("automations")
    .update({ ...values, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw error;
  await syncFollowups(id, parseReminders(formData));
  revalidatePath("/automations");
  revalidatePath("/");
  redirect("/automations");
}

export async function deleteAutomation(id: string) {
  if (isDemo()) {
    const s = demoStore();
    s.automations = s.automations.filter((a) => a.id !== id);
    revalidatePath("/automations");
    return;
  }
  const supabase = supabaseAdmin();
  await supabase.from("automations").delete().eq("id", id);
  revalidatePath("/automations");
  revalidatePath("/");
}

export async function toggleAutomation(id: string, active: boolean) {
  if (isDemo()) {
    const a = demoStore().automations.find((x) => x.id === id);
    if (a) a.active = active;
    revalidatePath("/automations");
    return;
  }
  const supabase = supabaseAdmin();
  await supabase.from("automations").update({ active }).eq("id", id);
  revalidatePath("/automations");
  revalidatePath("/");
}
