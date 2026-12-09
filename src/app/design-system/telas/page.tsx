import { notFound } from "next/navigation";
import AppShell from "@/components/AppShell";
import FunnelsView from "@/components/views/FunnelsView";
import AutomationsView from "@/components/views/AutomationsView";
import DashboardView from "@/components/views/DashboardView";
import ChatPreview from "./ChatPreview";
import AutomationForm from "@/components/AutomationForm";
import FunnelForm from "@/components/FunnelForm";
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

export default async function Telas({ searchParams }: { searchParams: Promise<{ tela?: string; vazio?: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const { tela, vazio } = await searchParams;
  async function noop() {
    "use server";
  }
  if (tela === "forms") {
    return (
      <AppShell>
        <div className="grid max-w-2xl gap-10">
          <FunnelForm action={noop} />
          <AutomationForm media={[]} action={noop} />
        </div>
      </AppShell>
    );
  }
  if (tela === "chat") {
    return <ChatPreview />;
  }
  return (
    <AppShell>
      {tela === "painel" ? (
        <DashboardView
          connected
          wasConnectedBefore
          igUsername="conta_exemplo"
          authorizeUrl="#"
          preset="week"
          customMonth={12}
          customYear={2026}
          periodLabel="essa semana"
          breakdownDescription="Essa semana, por dia"
          stats={{ automationsActive: 3, automationsTotal: 4, formsActive: 2, formsTotal: 3, commentsAnswered: 516, clicks: 169, leadsViaForms: 41, conversionRate: 33, contactsViaAutomations: 516, capturePageVisits: 88 } as never}
          messages={["seg","ter","qua","qui","sex","sáb","dom"].map((label, i) => ({ label, value: vazio ? 0 : [40, 62, 31, 80, 54, 12, 20][i] })) as never}
          leadsBreakdown={["seg","ter","qua","qui","sex","sáb","dom"].map((label, i) => ({ label, value: vazio ? 0 : [5, 9, 3, 12, 8, 1, 3][i] })) as never}
          topFunnels={(vazio ? [] : [{ name: "Guia de IA", value: 28 }, { name: "Checklist", value: 9 }, { name: "Planilha", value: 4 }]) as never}
          leadJourney={{ total: 0, rows: [] } as never}
        />
      ) : tela === "automacoes" ? (
        <AutomationsView automations={automations} stats={stats} />
      ) : (
        <FunnelsView funnels={funnels} siteUrl="https://example.com" />
      )}
    </AppShell>
  );
}
