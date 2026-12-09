"use server";

import { supabaseAdmin } from "@/lib/supabase";
import { isDemo, demoStats, demoMessages, demoLeadsBreakdown, demoTopFunnels, demoJourney } from "@/lib/demo";

export type DashboardRangePreset = "today" | "yesterday" | "week" | "month" | "custom";

export interface DashboardRangeInput {
  preset: DashboardRangePreset;
  /** 1-12, só usado (e obrigatório) quando preset === "custom". */
  month?: number;
  year?: number;
}

export interface DashboardStats {
  automationsActive: number;
  automationsTotal: number;
  formsActive: number;
  formsTotal: number;
  commentsAnswered: number;
  clicks: number;
  contactsViaAutomations: number;
  leadsViaForms: number;
  capturePageVisits: number;
  conversionRate: number | null;
}

export interface BreakdownPoint {
  label: string;
  value: number;
}

export interface FunnelRankPoint {
  name: string;
  slug: string;
  value: number;
}

/** Início da semana corrente (segunda-feira, 00:00 UTC). */
function startOfCurrentWeek(now: Date): Date {
  const day = now.getUTCDay(); // 0=dom..6=sáb
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const start = new Date(now);
  start.setUTCDate(start.getUTCDate() + diffToMonday);
  start.setUTCHours(0, 0, 0, 0);
  return start;
}

function daysInMonth(year: number, month1to12: number): number {
  return new Date(Date.UTC(year, month1to12, 0)).getUTCDate();
}

interface ResolvedRange {
  start: Date;
  end: Date;
  bucketUnit: "hour" | "day";
  bucketCount: number;
}

function withEnd(start: Date, bucketUnit: "hour" | "day", bucketCount: number): ResolvedRange {
  const end = new Date(start);
  if (bucketUnit === "hour") end.setUTCHours(end.getUTCHours() + bucketCount);
  else end.setUTCDate(end.getUTCDate() + bucketCount);
  return { start, end, bucketUnit, bucketCount };
}

/** Traduz a seleção do filtro (hoje/ontem/semana/mês/mês específico) num
 * início+fim de janela + o tamanho/unidade dos buckets pros gráficos — tudo
 * no dashboard usa essa mesma resolução, então filtro e gráficos nunca
 * desalinham. O fim importa pra "ontem" e mês passado não vazarem dados de
 * hoje em diante (sem ele, uma consulta só com "a partir de X" pegaria tudo
 * até agora). */
function resolveRange(input: DashboardRangeInput): ResolvedRange {
  const now = new Date();

  if (input.preset === "today") {
    const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    return withEnd(start, "hour", 24);
  }

  if (input.preset === "yesterday") {
    const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 1));
    return withEnd(start, "hour", 24);
  }

  if (input.preset === "week") {
    return withEnd(startOfCurrentWeek(now), "day", 7);
  }

  if (input.preset === "custom" && input.month && input.year) {
    const start = new Date(Date.UTC(input.year, input.month - 1, 1));
    return withEnd(start, "day", daysInMonth(input.year, input.month));
  }

  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  return withEnd(start, "day", daysInMonth(now.getUTCFullYear(), now.getUTCMonth() + 1));
}

interface Bucket {
  start: Date;
  end: Date;
  label: string;
}

function buildBuckets({ start, bucketUnit, bucketCount }: ResolvedRange): Bucket[] {
  const buckets: Bucket[] = [];
  for (let i = 0; i < bucketCount; i++) {
    const bStart = new Date(start);
    const bEnd = new Date(start);
    if (bucketUnit === "hour") {
      bStart.setUTCHours(bStart.getUTCHours() + i);
      bEnd.setUTCHours(bEnd.getUTCHours() + i + 1);
    } else {
      bStart.setUTCDate(bStart.getUTCDate() + i);
      bEnd.setUTCDate(bEnd.getUTCDate() + i + 1);
    }
    const label = bucketUnit === "hour" ? `${bStart.getUTCHours()}h` : `${bStart.getUTCDate()}/${bStart.getUTCMonth() + 1}`;
    buckets.push({ start: bStart, end: bEnd, label });
  }
  return buckets;
}

function bucketize(rows: { at: string }[], resolved: ResolvedRange): BreakdownPoint[] {
  const buckets = buildBuckets(resolved);
  return buckets.map(({ start, end, label }) => {
    const value = rows.filter((r) => {
      const t = new Date(r.at).getTime();
      return t >= start.getTime() && t < end.getTime();
    }).length;
    return { label, value };
  });
}

export async function getDashboardStats(input: DashboardRangeInput): Promise<DashboardStats> {
  if (isDemo()) return demoStats;
  const supabase = supabaseAdmin();
  const { start, end } = resolveRange(input);
  const since = start.toISOString();
  const until = end.toISOString();

  const [
    { count: automationsActive },
    { count: automationsTotal },
    { count: formsActive },
    { count: formsTotal },
    { count: commentsAnswered },
    { count: clicks },
    { count: contacts },
    { count: leads },
    { count: captureVisits },
  ] = await Promise.all([
    supabase.from("automations").select("id", { count: "exact", head: true }).eq("active", true),
    supabase.from("automations").select("id", { count: "exact", head: true }),
    supabase.from("funnels").select("id", { count: "exact", head: true }).eq("active", true),
    supabase.from("funnels").select("id", { count: "exact", head: true }),
    supabase
      .from("queue")
      .select("id", { count: "exact", head: true })
      .eq("kind", "private_reply")
      .eq("status", "sent")
      .gte("updated_at", since)
      .lt("updated_at", until),
    supabase
      .from("queue")
      .select("id", { count: "exact", head: true })
      .eq("kind", "link_message")
      .eq("status", "sent")
      .gte("updated_at", since)
      .lt("updated_at", until),
    supabase
      .from("contacts")
      .select("id", { count: "exact", head: true })
      .gte("first_contact_at", since)
      .lt("first_contact_at", until),
    supabase
      .from("funnel_leads")
      .select("id", { count: "exact", head: true })
      .gte("created_at", since)
      .lt("created_at", until),
    supabase
      .from("capture_page_visits")
      .select("id", { count: "exact", head: true })
      .gte("created_at", since)
      .lt("created_at", until),
  ]);

  const commentsCount = commentsAnswered ?? 0;
  const clicksCount = clicks ?? 0;

  return {
    automationsActive: automationsActive ?? 0,
    automationsTotal: automationsTotal ?? 0,
    formsActive: formsActive ?? 0,
    formsTotal: formsTotal ?? 0,
    commentsAnswered: commentsCount,
    clicks: clicksCount,
    contactsViaAutomations: contacts ?? 0,
    leadsViaForms: leads ?? 0,
    capturePageVisits: captureVisits ?? 0,
    conversionRate: commentsCount > 0 ? Math.round((clicksCount / commentsCount) * 100) : null,
  };
}

/** Mensagens enviadas (resposta privada, DM, link, lembrete) dentro do
 * período selecionado, com granularidade adaptada (por hora no "hoje", por
 * dia em semana/mês). */
export async function getMessagesBreakdown(input: DashboardRangeInput): Promise<BreakdownPoint[]> {
  if (isDemo()) return demoMessages;
  const supabase = supabaseAdmin();
  const resolved = resolveRange(input);

  const { data, error } = await supabase
    .from("queue")
    .select("updated_at")
    .eq("status", "sent")
    .gte("updated_at", resolved.start.toISOString())
    .lt("updated_at", resolved.end.toISOString());
  if (error) throw error;

  return bucketize((data ?? []).map((r) => ({ at: r.updated_at })), resolved);
}

/** Leads de formulário capturados dentro do período selecionado, mesma
 * granularidade adaptativa do gráfico de mensagens. */
export async function getLeadsBreakdown(input: DashboardRangeInput): Promise<BreakdownPoint[]> {
  if (isDemo()) return demoLeadsBreakdown;
  const supabase = supabaseAdmin();
  const resolved = resolveRange(input);

  const { data, error } = await supabase
    .from("funnel_leads")
    .select("created_at")
    .gte("created_at", resolved.start.toISOString())
    .lt("created_at", resolved.end.toISOString());
  if (error) throw error;

  return bucketize((data ?? []).map((r) => ({ at: r.created_at })), resolved);
}

/** Ranking dos formulários com mais leads dentro do período selecionado (top 5). */
export async function getTopFunnels(input: DashboardRangeInput): Promise<FunnelRankPoint[]> {
  if (isDemo()) return demoTopFunnels;
  const supabase = supabaseAdmin();
  const { start, end } = resolveRange(input);

  const [{ data: funnels, error: funnelsError }, { data: leads, error: leadsError }] = await Promise.all([
    supabase.from("funnels").select("id,name,slug"),
    supabase.from("funnel_leads").select("funnel_id").gte("created_at", start.toISOString()).lt("created_at", end.toISOString()),
  ]);
  if (funnelsError) throw funnelsError;
  if (leadsError) throw leadsError;

  const counts: Record<string, number> = {};
  for (const l of leads ?? []) counts[l.funnel_id] = (counts[l.funnel_id] ?? 0) + 1;

  return (funnels ?? [])
    .map((f) => ({ name: f.name, slug: f.slug, value: counts[f.id] ?? 0 }))
    .filter((f) => f.value > 0)
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);
}

export interface LeadJourneyRow {
  contactId: string;
  instagram: string | null;
  firstContactAt: string;
  reachedForm: boolean;
  formName: string | null;
  formAt: string | null;
}

const LEAD_JOURNEY_LIMIT = 50;

/** Jornada individual dos leads capturados via automação no período: quem
 * ficou só na etapa 1 e quem avançou pra etapa 2 (preencheu um formulário
 * com o link rastreado por ?ref=). Mais recentes primeiro, limitado a 50. */
export async function getLeadJourney(
  input: DashboardRangeInput,
): Promise<{ rows: LeadJourneyRow[]; total: number }> {
  if (isDemo()) return demoJourney;
  const supabase = supabaseAdmin();
  const { start, end } = resolveRange(input);

  const { data: contacts, error: contactsError, count } = await supabase
    .from("contacts")
    .select("id, username, first_contact_at", { count: "exact" })
    .gte("first_contact_at", start.toISOString())
    .lt("first_contact_at", end.toISOString())
    .order("first_contact_at", { ascending: false })
    .limit(LEAD_JOURNEY_LIMIT);
  if (contactsError) throw contactsError;

  const contactIds = (contacts ?? []).map((c) => c.id);
  const leadByContact = new Map<string, { nome: string; created_at: string }>();

  if (contactIds.length > 0) {
    const { data: leads, error: leadsError } = await supabase
      .from("funnel_leads")
      .select("contact_id, nome, created_at")
      .in("contact_id", contactIds);
    if (leadsError) throw leadsError;
    for (const l of leads ?? []) {
      if (l.contact_id) leadByContact.set(l.contact_id, l);
    }
  }

  const rows = (contacts ?? []).map((c) => {
    const lead = leadByContact.get(c.id);
    return {
      contactId: c.id,
      instagram: c.username,
      firstContactAt: c.first_contact_at,
      reachedForm: Boolean(lead),
      formName: lead?.nome ?? null,
      formAt: lead?.created_at ?? null,
    };
  });

  return { rows, total: count ?? rows.length };
}
