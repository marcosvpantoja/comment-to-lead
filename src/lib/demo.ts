/**
 * Modo demonstração, só para navegar no sistema localmente sem banco.
 * Liga sozinho quando NEXT_PUBLIC_SUPABASE_URL não está definida e o ambiente
 * não é produção. Os dados são fictícios e ficam só na memória do servidor:
 * somem ao reiniciar. Nunca roda em produção.
 */
import type { Automation, Funnel, FunnelLead } from "@/lib/types";

export function isDemo(): boolean {
  return process.env.NODE_ENV !== "production" && !process.env.NEXT_PUBLIC_SUPABASE_URL;
}

const now = new Date().toISOString();

const baseAutomation = {
  match_type: "contains",
  specific_media_id: null,
  public_reply_enabled: false,
  public_replies: [],
  dm_welcome_text: null,
  dm_button_label: "Já estou seguindo",
  require_follow: true,
  follow_gate_text: null,
  link_text: "Aqui está o material!",
  link_button_label: "Acessar",
  link_url: "https://example.com/material",
  created_at: now,
  updated_at: now,
  followups: [],
} as const;

const mkFunnel = (id: string, name: string, slug: string, active: boolean): Funnel => ({
  id, name, slug, active,
  destination_url: `https://example.com/${slug}`,
  agent_name: "Ana", agent_company: "Empresa Exemplo", agent_photo_url: null,
  created_at: now, updated_at: now,
});

const g = globalThis as unknown as {
  __demo?: { automations: Automation[]; funnels: Funnel[]; leads: FunnelLead[] };
};

export function demoStore() {
  g.__demo ??= {
    automations: [
      { ...baseAutomation, id: "a1", name: "Material de IA", active: true, trigger_comment: true, trigger_story_reply: true, trigger_dm: false, keywords: ["ia", "quero"] },
      { ...baseAutomation, id: "a2", name: "Checklist de processos", active: true, trigger_comment: true, trigger_story_reply: false, trigger_dm: true, keywords: ["checklist"] },
      { ...baseAutomation, id: "a3", name: "Planilha de custos", active: false, trigger_comment: false, trigger_story_reply: false, trigger_dm: true, keywords: ["planilha"] },
    ] as unknown as Automation[],
    funnels: [
      mkFunnel("f1", "Guia de IA para PMEs", "ia", true),
      mkFunnel("f2", "Checklist de processos", "processos", true),
      mkFunnel("f3", "Planilha de custos", "custos", false),
    ],
    leads: ["f1", "f1", "f1", "f2", "f2", "f3"].map((funnel_id, i) => ({
      id: `l${i}`, funnel_id, contact_id: null,
      nome: `Pessoa ${i + 1}`, empresa: `Empresa ${i + 1}`, faturamento: "R$ 2 a 10 milhões",
      email: `pessoa${i + 1}@exemplo.com`, ia: "Ainda não", whatsapp: "(11) 90000-0000",
      created_at: now,
    })),
  };
  return g.__demo;
}

export const demoAutomationStats = {
  a1: { comments: 420, clicks: 138 },
  a2: { comments: 96, clicks: 31 },
  a3: { comments: 0, clicks: 0 },
};

const days = ["seg", "ter", "qua", "qui", "sex", "sáb", "dom"];
export const demoMessages = days.map((label, i) => ({ label, value: [40, 62, 31, 80, 54, 12, 20][i] }));
export const demoLeadsBreakdown = days.map((label, i) => ({ label, value: [5, 9, 3, 12, 8, 1, 3][i] }));
export const demoStats = {
  automationsActive: 2, automationsTotal: 3, formsActive: 2, formsTotal: 3,
  commentsAnswered: 516, clicks: 169, contactsViaAutomations: 516,
  leadsViaForms: 41, capturePageVisits: 38, conversionRate: 33,
};
export const demoTopFunnels = [
  { name: "Guia de IA para PMEs", slug: "ia", value: 28 },
  { name: "Checklist de processos", slug: "processos", value: 9 },
  { name: "Planilha de custos", slug: "custos", value: 4 },
];
export const demoJourney = {
  total: 3,
  rows: [
    { contactId: "c1", instagram: "conta_um", firstContactAt: now, reachedForm: true, formName: "Pessoa 1", formAt: now },
    { contactId: "c2", instagram: "conta_dois", firstContactAt: now, reachedForm: false, formName: null, formAt: null },
    { contactId: "c3", instagram: "conta_tres", firstContactAt: now, reachedForm: true, formName: "Pessoa 3", formAt: now },
  ],
};
