import Link from "next/link";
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
import StatTile from "@/components/StatTile";
import CollapsibleCard from "@/components/CollapsibleCard";
import BarChart from "@/components/charts/BarChart";
import RankBars from "@/components/charts/RankBars";
import FunnelStages from "@/components/charts/FunnelStages";
import { InstagramIcon } from "@/components/icons";

export const dynamic = "force-dynamic";

const FULL_MONTHS = [
  "janeiro", "fevereiro", "março", "abril", "maio", "junho",
  "julho", "agosto", "setembro", "outubro", "novembro", "dezembro",
];

const SHORT_MONTHS = [
  "jan", "fev", "mar", "abr", "mai", "jun",
  "jul", "ago", "set", "out", "nov", "dez",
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

function Card({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mb-6 rounded-xl border border-border bg-surface p-5 shadow-sm">
      <h2 className="text-sm font-semibold text-foreground/80">{title}</h2>
      {description && <p className="mt-0.5 text-xs text-foreground/50">{description}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

function RangeFilter({
  preset,
  customMonth,
  customYear,
}: {
  preset: DashboardRangePreset;
  customMonth: number;
  customYear: number;
}) {
  const segClass = (active: boolean) =>
    `whitespace-nowrap rounded-md px-1.5 py-1 text-xs font-medium transition-colors sm:px-3 sm:py-1.5 sm:text-sm ${
      active ? "bg-brand text-white" : "text-foreground/60 hover:text-foreground"
    }`;
  const currentYear = new Date().getUTCFullYear();
  const years = [currentYear, currentYear - 1, currentYear - 2];

  return (
    <div className="mb-6 overflow-x-auto">
      <div className="flex w-max items-center gap-1 sm:gap-2">
        <div className="flex shrink-0 gap-0.5 rounded-lg border border-border bg-surface p-1 sm:gap-1">
          <Link href="/?range=today" className={segClass(preset === "today")}>
            Hoje
          </Link>
          <Link href="/?range=yesterday" className={segClass(preset === "yesterday")}>
            Ontem
          </Link>
          <Link href="/?range=week" className={segClass(preset === "week")}>
            Semana
          </Link>
          <Link href="/?range=month" className={segClass(preset === "month")}>
            Mês
          </Link>
        </div>

        <form
          action="/"
          className={`flex shrink-0 items-center gap-1 rounded-lg border p-1 sm:gap-1.5 ${
            preset === "custom" ? "border-brand bg-brand/5" : "border-border bg-surface"
          }`}
        >
          <input type="hidden" name="range" value="custom" />
          <select
            name="month"
            defaultValue={customMonth}
            className="rounded-md bg-transparent px-1 py-1 text-xs text-foreground outline-none sm:px-2 sm:py-1.5 sm:text-sm"
          >
            {SHORT_MONTHS.map((m, i) => (
              <option key={m} value={i + 1} className="bg-surface text-foreground">
                {m}
              </option>
            ))}
          </select>
          <select
            name="year"
            defaultValue={customYear}
            className="rounded-md bg-transparent px-1 py-1 text-xs text-foreground outline-none sm:px-2 sm:py-1.5 sm:text-sm"
          >
            {years.map((y) => (
              <option key={y} value={y} className="bg-surface text-foreground">
                {y}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="whitespace-nowrap rounded-md bg-foreground/10 px-1.5 py-1 text-xs font-medium text-foreground/80 transition-colors hover:bg-foreground/15 sm:px-3 sm:py-1.5 sm:text-sm"
          >
            Ver
          </button>
        </form>
      </div>
    </div>
  );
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
      <header className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="mt-1 text-sm text-foreground/60">
          Visão geral das automações de Instagram e dos formulários de qualificação.
        </p>
      </header>

      {conectado && (
        <p className="mb-4 rounded-lg bg-emerald-500/10 px-4 py-2.5 text-sm font-medium text-emerald-600 dark:text-emerald-400">
          Instagram conectado com sucesso!
        </p>
      )}
      {erro && (
        <p className="mb-4 rounded-lg bg-red-500/10 px-4 py-2.5 text-sm font-medium text-red-600 dark:text-red-400">
          Não deu pra conectar o Instagram. Tenta de novo.
        </p>
      )}

      <section className="mb-6 rounded-xl border border-border bg-surface p-5 shadow-sm">
        {connected ? (
          <div className="flex items-center gap-3">
            {profilePictureUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={profilePictureUrl}
                alt={config?.ig_username ?? ""}
                className="h-12 w-12 rounded-full border border-border object-cover"
              />
            )}
            <div>
              <p className="font-semibold">@{config?.ig_username}</p>
              <p className="flex items-center gap-1.5 text-sm text-emerald-600 dark:text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Conectado
              </p>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr from-amber-400 via-pink-500 to-purple-600 text-white">
                <InstagramIcon />
              </span>
              <p className="text-sm text-foreground/70">
                {wasConnectedBefore
                  ? "A conexão com o Instagram caiu (sessão revogada pelo Meta) — reconecte pra voltar a funcionar."
                  : "Nenhuma conta do Instagram conectada ainda."}
              </p>
            </div>
            <a
              href={buildAuthorizeUrl()}
              className="brand-gradient shrink-0 rounded-lg px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-90"
            >
              Conectar Instagram
            </a>
          </div>
        )}
      </section>

      <RangeFilter preset={preset} customMonth={customMonth} customYear={customYear} />

      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <StatTile
          label="Automações ativas"
          value={`${stats.automationsActive}/${stats.automationsTotal}`}
        />
        <StatTile label="Formulários ativos" value={`${stats.formsActive}/${stats.formsTotal}`} />
        <StatTile label={`Comentários respondidos (${periodLabel})`} value={stats.commentsAnswered} />
        <StatTile label={`Cliques no link (${periodLabel})`} value={stats.clicks} />
        <StatTile label={`Leads via formulário (${periodLabel})`} value={stats.leadsViaForms} />
        <StatTile
          label={`Taxa de conversão (${periodLabel})`}
          value={stats.conversionRate !== null ? `${stats.conversionRate}%` : "—"}
          accent
        />
      </div>

      <Card title="Funil de conversão" description={`Etapas do fluxo — ${periodLabel}`}>
        <FunnelStages
          stages={[
            { step: 1, label: "Automação (Instagram)", value: stats.contactsViaAutomations },
            { step: 2, label: "Formulário preenchido", value: stats.leadsViaForms },
            { step: 3, label: "Página de captura acessada", value: stats.capturePageVisits },
          ]}
        />
      </Card>

      <CollapsibleCard
        title="Jornada dos leads"
        description={
          leadJourney.total > leadJourney.rows.length
            ? `${leadJourney.rows.length} mais recentes de ${leadJourney.total} — ${periodLabel}`
            : `${periodLabel}, do mais recente pro mais antigo`
        }
        defaultOpen={false}
      >
        {leadJourney.rows.length === 0 ? (
          <p className="text-sm text-foreground/50">Nenhum contato capturado via automação no período.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-foreground/[0.04] text-xs uppercase text-foreground/50">
                <tr>
                  <th className="px-3 py-2">Instagram</th>
                  <th className="px-3 py-2">Etapa 1 · Automação</th>
                  <th className="px-3 py-2">Etapa 2 · Formulário</th>
                </tr>
              </thead>
              <tbody>
                {leadJourney.rows.map((row) => (
                  <tr key={row.contactId} className="border-t border-border">
                    <td className="px-3 py-2 font-medium">
                      {row.instagram ? `@${row.instagram}` : "—"}
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap text-foreground/60">
                      {new Date(row.firstContactAt).toLocaleString("pt-BR")}
                    </td>
                    <td className="px-3 py-2">
                      {row.reachedForm ? (
                        <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-brand/10 px-2 py-0.5 text-xs font-semibold text-brand">
                          {row.formName} · {row.formAt && new Date(row.formAt).toLocaleDateString("pt-BR")}
                        </span>
                      ) : (
                        <span className="whitespace-nowrap rounded-full bg-foreground/10 px-2 py-0.5 text-xs font-medium text-foreground/50">
                          Ainda não preencheu
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CollapsibleCard>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card title="Mensagens enviadas" description={breakdownDescription}>
          <BarChart data={messages} />
        </Card>
        <Card title="Leads capturados" description={breakdownDescription}>
          <BarChart data={leadsBreakdown} />
        </Card>
      </div>

      <Card title="Formulários com mais leads" description={`Top 5 — ${periodLabel}`}>
        {topFunnels.length === 0 ? (
          <p className="text-sm text-foreground/50">Nenhum lead capturado no período.</p>
        ) : (
          <RankBars data={topFunnels.map((f) => ({ label: f.name, value: f.value }))} />
        )}
      </Card>
    </AppShell>
  );
}
