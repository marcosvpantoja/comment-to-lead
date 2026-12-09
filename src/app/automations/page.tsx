import { listAutomations, deleteAutomation, toggleAutomation, getAutomationStats } from "@/app/actions/automations";
import AppShell from "@/components/AppShell";
import AutomationsView from "@/components/views/AutomationsView";

export const dynamic = "force-dynamic";

export default async function AutomationsPage() {
  const [automations, stats] = await Promise.all([listAutomations(), getAutomationStats()]);

  return (
    <AppShell>
      <AutomationsView
        automations={automations}
        stats={stats}
        toggleFor={(a) => toggleAutomation.bind(null, a.id, !a.active)}
        deleteFor={(a) => deleteAutomation.bind(null, a.id)}
      />
    </AppShell>
  );
}
