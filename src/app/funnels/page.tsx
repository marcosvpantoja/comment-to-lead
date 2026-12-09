import { listFunnels, deleteFunnel, toggleFunnel } from "@/app/actions/funnels";
import AppShell from "@/components/AppShell";
import FunnelsView from "@/components/views/FunnelsView";

export const dynamic = "force-dynamic";

const SITE_URL = process.env.CAPTURE_SITE_URL ?? "https://example.com";

export default async function FunnelsPage() {
  const funnels = await listFunnels();

  return (
    <AppShell>
      <FunnelsView
        funnels={funnels}
        siteUrl={SITE_URL}
        toggleFor={(f) => toggleFunnel.bind(null, f.id, !f.active)}
        deleteFor={(f) => deleteFunnel.bind(null, f.id)}
      />
    </AppShell>
  );
}
