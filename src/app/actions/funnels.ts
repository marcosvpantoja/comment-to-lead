"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase";
import { isDemo, demoStore } from "@/lib/demo";
import { pushLeadToSheets } from "@/lib/sheets";
import { syncTrelloCard } from "@/lib/trello";
import type { Funnel, FunnelLead, FunnelLeadAnswers } from "@/lib/types";

function slugify(value: string) {
  return (
    value
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "formulario"
  );
}

function isValidUrl(value: string) {
  try {
    const u = new URL(value);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

async function uniqueSlug(base: string): Promise<string> {
  const supabase = supabaseAdmin();
  let slug = base;
  for (let i = 0; i < 20; i++) {
    const { data: existing } = await supabase
      .from("funnels")
      .select("id")
      .eq("slug", slug)
      .maybeSingle();
    if (!existing) return slug;
    slug = `${base}-${Math.random().toString(36).slice(2, 6)}`;
  }
  return `${base}-${Date.now()}`;
}

export async function listFunnels(): Promise<Funnel[]> {
  if (isDemo()) {
    const s = demoStore();
    return s.funnels.map((f) => ({ ...f, lead_count: s.leads.filter((l) => l.funnel_id === f.id).length }));
  }
  const supabase = supabaseAdmin();
  const { data: funnels, error } = await supabase
    .from("funnels")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;

  const { data: leads, error: leadsError } = await supabase
    .from("funnel_leads")
    .select("funnel_id");
  if (leadsError) throw leadsError;

  const counts: Record<string, number> = {};
  for (const l of leads ?? []) counts[l.funnel_id] = (counts[l.funnel_id] ?? 0) + 1;

  return (funnels as Funnel[]).map((f) => ({ ...f, lead_count: counts[f.id] ?? 0 }));
}

export async function getFunnel(id: string): Promise<Funnel | null> {
  if (isDemo()) return demoStore().funnels.find((f) => f.id === id) ?? null;
  const supabase = supabaseAdmin();
  const { data } = await supabase.from("funnels").select("*").eq("id", id).maybeSingle();
  return data as Funnel | null;
}

/** Só formulários ativos — usado pela página pública /f/[slug]. */
export async function getFunnelBySlug(slug: string): Promise<Funnel | null> {
  if (isDemo()) return demoStore().funnels.find((f) => f.slug === slug && f.active) ?? null;
  const supabase = supabaseAdmin();
  const { data } = await supabase
    .from("funnels")
    .select("*")
    .eq("slug", slug)
    .eq("active", true)
    .maybeSingle();
  return data as Funnel | null;
}

export async function getFunnelLeads(funnelId: string): Promise<FunnelLead[]> {
  if (isDemo()) return demoStore().leads.filter((l) => l.funnel_id === funnelId);
  const supabase = supabaseAdmin();
  const { data, error } = await supabase
    .from("funnel_leads")
    .select("*")
    .eq("funnel_id", funnelId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data as FunnelLead[];
}

function readAgent(formData: FormData) {
  const text = (key: string, max: number) =>
    String(formData.get(key) ?? "").trim().slice(0, max) || null;
  return {
    agent_name: text("agent_name", 60),
    agent_company: text("agent_company", 60),
  };
}

export async function createFunnel(formData: FormData) {
  if (isDemo()) {
    const name = String(formData.get("name") ?? "").trim() || "Formulário";
    demoStore().funnels.unshift({ id: `f${Date.now()}`, name, slug: slugify(name), active: true, destination_url: String(formData.get("destination_url") ?? ""), agent_name: String(formData.get("agent_name") ?? "") || null, agent_company: String(formData.get("agent_company") ?? "") || null, agent_photo_url: null, created_at: new Date().toISOString(), updated_at: new Date().toISOString() });
    revalidatePath("/funnels");
    redirect("/funnels");
  }
  const name = String(formData.get("name") ?? "").trim().slice(0, 120);
  const destinationUrl = String(formData.get("destination_url") ?? "").trim();
  if (!name) throw new Error("Informe o nome do formulário");
  if (!isValidUrl(destinationUrl)) throw new Error("Informe um link válido (http/https)");

  const supabase = supabaseAdmin();
  const slug = await uniqueSlug(slugify(name));

  const { error } = await supabase
    .from("funnels")
    .insert({ name, slug, destination_url: destinationUrl, ...readAgent(formData) });
  if (error) throw error;

  revalidatePath("/funnels");
  revalidatePath("/");
  redirect("/funnels");
}

export async function updateFunnel(id: string, formData: FormData) {
  if (isDemo()) {
    const f = demoStore().funnels.find((x) => x.id === id);
    if (f) {
      f.name = String(formData.get("name") ?? f.name);
      f.destination_url = String(formData.get("destination_url") ?? f.destination_url);
      f.agent_name = String(formData.get("agent_name") ?? "") || null;
      f.agent_company = String(formData.get("agent_company") ?? "") || null;
    }
    revalidatePath("/funnels");
    redirect("/funnels");
  }
  const name = String(formData.get("name") ?? "").trim().slice(0, 120);
  const destinationUrl = String(formData.get("destination_url") ?? "").trim();
  if (!name) throw new Error("Informe o nome do formulário");
  if (!isValidUrl(destinationUrl)) throw new Error("Informe um link válido (http/https)");

  const supabase = supabaseAdmin();
  const { error } = await supabase
    .from("funnels")
    .update({
      name,
      destination_url: destinationUrl,
      ...readAgent(formData),
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);
  if (error) throw error;

  revalidatePath("/funnels");
  revalidatePath("/");
  redirect("/funnels");
}

export async function toggleFunnel(id: string, active: boolean) {
  if (isDemo()) {
    const f = demoStore().funnels.find((x) => x.id === id);
    if (f) f.active = active;
    revalidatePath("/funnels");
    return;
  }
  const supabase = supabaseAdmin();
  await supabase.from("funnels").update({ active }).eq("id", id);
  revalidatePath("/funnels");
  revalidatePath("/");
}

export async function deleteFunnel(id: string) {
  if (isDemo()) {
    const s = demoStore();
    s.funnels = s.funnels.filter((f) => f.id !== id);
    revalidatePath("/funnels");
    return;
  }
  const supabase = supabaseAdmin();
  await supabase.from("funnels").delete().eq("id", id);
  revalidatePath("/funnels");
  revalidatePath("/");
}

/** Chamada pelo chat público (não é form action): grava o lead — ligando de
 * volta ao contato do Instagram que originou (etapa 1), quando rastreável —
 * e replica pra planilha do Google como "Formulário". Nunca lança — a pessoa
 * já viu a tela de "liberando acesso" e vai ser redirecionada de qualquer
 * forma. */
export async function submitFunnelLead(
  funnelId: string,
  funnelName: string,
  answers: FunnelLeadAnswers,
  contactId: string | null,
) {
  if (isDemo()) {
    demoStore().leads.unshift({ id: `l${Date.now()}`, funnel_id: funnelId, contact_id: null, nome: answers.nome, empresa: answers.empresa, faturamento: answers.faturamento, email: answers.email, ia: answers.ia, whatsapp: answers.whatsapp, created_at: new Date().toISOString() });
    return;
  }
  const supabase = supabaseAdmin();

  let linkedContactId: string | null = null;
  let contactUsername: string | null = null;
  if (contactId) {
    const { data: contact } = await supabase
      .from("contacts")
      .select("id, username")
      .eq("id", contactId)
      .maybeSingle();
    if (contact) {
      linkedContactId = contact.id;
      contactUsername = contact.username;
    }
  }

  const { data: lead, error } = await supabase
    .from("funnel_leads")
    .insert({
      funnel_id: funnelId,
      contact_id: linkedContactId,
      nome: answers.nome,
      empresa: answers.empresa || null,
      faturamento: answers.faturamento || null,
      email: answers.email || null,
      ia: answers.ia || null,
      whatsapp: answers.whatsapp || null,
    })
    .select("id")
    .single();
  if (error) console.error("Erro salvando lead do formulário:", error.message);

  await pushLeadToSheets({
    lead_id: linkedContactId ?? lead?.id ?? `${funnelId}:${answers.whatsapp || answers.email || answers.nome}`,
    fase: "Formulário",
    nome: answers.nome,
    empresa: answers.empresa,
    faturamento: answers.faturamento,
    email: answers.email,
    ia: answers.ia,
    whatsapp: answers.whatsapp,
    instagram: contactUsername ? `@${contactUsername}` : null,
    agendamento: "Sem agendamento",
    origem: funnelName,
  });
  await syncTrelloCard(supabase, linkedContactId, {
    lead_id: linkedContactId ?? lead?.id ?? `${funnelId}:${answers.whatsapp || answers.email || answers.nome}`,
    fase: "Formulário",
    nome: answers.nome,
    empresa: answers.empresa,
    faturamento: answers.faturamento,
    email: answers.email,
    ia: answers.ia,
    whatsapp: answers.whatsapp,
    instagram: contactUsername ? `@${contactUsername}` : null,
    agendamento: "Sem agendamento",
    origem: funnelName,
  });
}
