import {
  getDashboardStats,
  getMessagesBreakdown,
  getLeadsBreakdown,
  getTopFunnels,
  getLeadJourney,
  type DashboardRangeInput,
  type DashboardRangePreset,
} from "@/app/actions/dashboard";
import { getConfig, getIgConnectionStatus } from "@/app/actions/config";
import AppShell from "@/components/AppShell";
import DashboardView from "@/components/views/DashboardView";

export const dynamic = "force-dynamic";

const FULL_MONTHS = [
  "janeiro", "fevereiro", "março", "abril", "maio", "junho",
  "julho", "agosto", "setembro", "outubro", "novembro", "dezembro",
];

function buildAuthorizeUrl() {
  const url = new URL("https://www.instagram.com/oauth/authorize");
  url.searchParams.set("client_id", process.env.INSTAGRAM_APP_ID ?? "");
  url.searchParams.set("redirect_uri", process.env.INSTAGRAM_REDIRECT_URI ?? "");
  url.searchParams.set("response_type", "code");
  url.searchParams.set(
    "scope",
    "instagram_business_basic,instagram_business_manage_messages,instagram_business_manage_comments",
  );
  return url.toString();
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ conectado?: string; erro?: string; range?: string; month?: string; year?: string }>;
}) {
  const { conectado, erro, range: rawRange, month: rawMonth, year: rawYear } = await searchParams;

  const now = new Date();
  const customMonth = Number(rawMonth) || now.getUTCMonth() + 1;
  const customYear = Number(rawYear) || now.getUTCFullYear();
  const isValidCustom = rawRange === "custom" && customMonth >= 1 && customMonth <= 12 && customYear >= 2000;

  const preset: DashboardRangePreset =
    rawRange === "today"
      ? "today"
      : rawRange === "yesterday"
        ? "yesterday"
        : rawRange === "month"
          ? "month"
          : isValidCustom
            ? "custom"
            : "week";

  const rangeInput: DashboardRangeInput =
    preset === "custom" ? { preset, month: customMonth, year: customYear } : { preset };

  const periodLabel =
    preset === "today"
      ? "hoje"
      : preset === "yesterday"
        ? "ontem"
        : preset === "week"
          ? "essa semana"
          : preset === "month"
            ? "esse mês"
            : `${FULL_MONTHS[customMonth - 1]} de ${customYear}`;

  const breakdownDescription =
    preset === "today"
      ? "Hoje, por hora"
      : preset === "yesterday"
        ? "Ontem, por hora"
        : preset === "week"
          ? "Essa semana, por dia"
          : preset === "month"
            ? "Esse mês, por dia"
            : `${FULL_MONTHS[customMonth - 1]} de ${customYear}, por dia`;

  const [config, stats, messages, leadsBreakdown, topFunnels, leadJourney] = await Promise.all([
    getConfig(),
    getDashboardStats(rangeInput),
    getMessagesBreakdown(rangeInput),
    getLeadsBreakdown(rangeInput),
    getTopFunnels(rangeInput),
    getLeadJourney(rangeInput),
  ]);
  const { connected, profilePictureUrl } = await getIgConnectionStatus(config);
  const wasConnectedBefore = Boolean(config?.access_token);

  return (
    <AppShell>
      <DashboardView
        conectado={conectado}
        erro={erro}
        connected={connected}
        wasConnectedBefore={wasConnectedBefore}
        profilePictureUrl={profilePictureUrl}
        igUsername={config?.ig_username}
        authorizeUrl={buildAuthorizeUrl()}
        preset={preset}
        customMonth={customMonth}
        customYear={customYear}
        periodLabel={periodLabel}
        breakdownDescription={breakdownDescription}
        stats={stats}
        messages={messages}
        leadsBreakdown={leadsBreakdown}
        topFunnels={topFunnels}
        leadJourney={leadJourney}
      />
    </AppShell>
  );
}
