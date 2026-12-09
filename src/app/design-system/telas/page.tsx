import { notFound } from "next/navigation";
import AppShell from "@/components/AppShell";
import FunnelsView from "@/components/views/FunnelsView";
import AutomationsView from "@/components/views/AutomationsView";
import type { Automation, Funnel } from "@/lib/types";

export const dynamic = "force-dynamic";

/** Dados fictícios: nenhuma consulta ao banco. Só em desenvolvimento. */
const now = "2026-12-09T12:00:00Z";
const funnels: Funnel[] = [
  { id: "1", name: "Guia de IA para PMEs", slug: "ia", destination_url: "https://example.com/ia", active: true, agent_name: null, agent_company: null, agent_photo_url: null, created_at: now, updated_at: now, lead_count: 128 },
  { id: "2", name: "Checklist de processos", slug: "processos", destination_url: "https://example.com/p", active: true, agent_name: null, agent_company: null, agent_photo_url: null, created_at: now, updated_at: now, lead_count: 41 },
  { id: "3", name: "Planilha de custos", slug: "custos", destination_url: "https://example.com/c", active: false, agent_name: null, agent_company: null, agent_photo_url: null, created_at: now, updated_at: now, lead_count: 9 },
];
const base = { match_type: "contains", specific_media_id: null, public_reply_enabled: false, public_replies: [], dm_welcome_text: null, dm_button_label: null, require_follow: true, follow_gate_text: null, link_text: null, link_button_label: null, link_url: null, created_at: now, updated_at: now } as const;
const automations = [
  { ...base, id: "a", name: "Material de IA", active: true, trigger_comment: true, trigger_story_reply: true, trigger_dm: false, keywords: ["ia", "quero"] },
  { ...base, id: "b", name: "Checklist", active: true, trigger_comment: true, trigger_story_reply: false, trigger_dm: true, keywords: ["checklist"] },
  { ...base, id: "c", name: "Planilha", active: false, trigger_comment: false, trigger_story_reply: false, trigger_dm: true, keywords: ["planilha"] },
] as unknown as Automation[];
const stats = { a: { comments: 420, clicks: 138 }, b: { comments: 96, clicks: 31 }, c: { comments: 0, clicks: 0 } };

export default async function Telas({ searchParams }: { searchParams: Promise<{ tela?: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const { tela } = await searchParams;
  return (
    <AppShell>
      {tela === "automacoes" ? (
        <AutomationsView automations={automations} stats={stats} />
      ) : (
        <FunnelsView funnels={funnels} siteUrl="https://example.com" />
      )}
    </AppShell>
  );
}
