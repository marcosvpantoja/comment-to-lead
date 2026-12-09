import Link from "next/link";
import type {
  DashboardRangePreset,
  getDashboardStats,
  getMessagesBreakdown,
  getLeadsBreakdown,
  getTopFunnels,
  getLeadJourney,
} from "@/app/actions/dashboard";
import FlashNotice from "@/components/FlashNotice";
import StatTile from "@/components/StatTile";
import CollapsibleCard from "@/components/CollapsibleCard";
import BarChart from "@/components/charts/BarChart";
import RankBars from "@/components/charts/RankBars";
import FunnelStages from "@/components/charts/FunnelStages";
import { InstagramIcon } from "@/components/icons";
import { H1, Body, buttonClass } from "@/components/ds";

const SHORT_MONTHS = [
  "jan", "fev", "mar", "abr", "mai", "jun",
  "jul", "ago", "set", "out", "nov", "dez",
];

export interface DashboardViewProps {
  conectado?: string;
  erro?: string;
  connected: boolean;
  wasConnectedBefore: boolean;
  profilePictureUrl?: string | null;
  igUsername?: string | null;
  authorizeUrl: string;
  preset: DashboardRangePreset;
  customMonth: number;
  customYear: number;
  periodLabel: string;
  breakdownDescription: string;
  stats: Awaited<ReturnType<typeof getDashboardStats>>;
  messages: Awaited<ReturnType<typeof getMessagesBreakdown>>;
  leadsBreakdown: Awaited<ReturnType<typeof getLeadsBreakdown>>;
  topFunnels: Awaited<ReturnType<typeof getTopFunnels>>;
  leadJourney: Awaited<ReturnType<typeof getLeadJourney>>;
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
    <section className="mb-6 rounded-[32px] border border-border bg-surface p-6">
      <h2 className="text-2xl font-light tracking-tight">{title}</h2>
      {description && <p className="mt-1 text-sm font-light text-foreground/50">{description}</p>}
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
    `whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-normal transition-colors sm:px-5 sm:py-2 ${
      active ? "bg-ink text-white" : "text-foreground/60 hover:text-foreground"
    }`;
  const currentYear = new Date().getUTCFullYear();
  const years = [currentYear, currentYear - 1, currentYear - 2];

  return (
    <div className="mb-6 overflow-x-auto">
      <div className="flex w-max items-center gap-1 sm:gap-2">
        <div className="flex shrink-0 gap-0.5 rounded-full bg-field p-1 sm:gap-1">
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
          className={`flex shrink-0 items-center gap-1 rounded-full p-1 sm:gap-1.5 ${
            preset === "custom" ? "bg-ink text-white" : "bg-field"
          }`}
        >
          <input type="hidden" name="range" value="custom" />
          <select
            name="month"
            defaultValue={customMonth}
            className="rounded-full bg-transparent px-2 py-1.5 text-sm outline-none"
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
            className="rounded-full bg-transparent px-2 py-1.5 text-sm outline-none"
          >
            {years.map((y) => (
              <option key={y} value={y} className="bg-surface text-foreground">
                {y}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="whitespace-nowrap rounded-full bg-surface px-4 py-1.5 text-sm font-normal text-ink transition-colors hover:bg-border"
          >
            Ver
          </button>
        </form>
      </div>
    </div>
  );
}

export default function DashboardView({
  conectado, erro, connected, wasConnectedBefore, profilePictureUrl, igUsername, authorizeUrl,
  preset, customMonth, customYear, periodLabel, breakdownDescription,
  stats, messages, leadsBreakdown, topFunnels, leadJourney,
}: DashboardViewProps) {
  // Blocos sem dado no período não aparecem: um gráfico zerado só ocupa espaço.
  const hasMessages = messages.some((d) => d.value > 0);
  const hasLeads = leadsBreakdown.some((d) => d.value > 0);
  return (
    <>
      <header className="mb-8">
        <H1>Dashboard</H1>
        <Body className="mt-2 max-w-xl text-foreground/60">
          Visão geral das automações de Instagram e dos formulários de qualificação.
        </Body>
      </header>

      {conectado && (
        <FlashNotice param="conectado" className="mb-4 rounded-[24px] bg-[var(--tone-lime)] px-5 py-3 text-base font-light text-ink">
          Instagram conectado com sucesso!
        </FlashNotice>
      )}
      {erro && (
        <FlashNotice param="erro" className="mb-4 rounded-[24px] bg-[var(--tone-orange)] px-5 py-3 text-base font-light text-white">
          Não deu pra conectar o Instagram. Tenta de novo.
        </FlashNotice>
      )}

      <section className="mb-6 rounded-[32px] border border-border bg-surface p-6">
        {connected ? (
          <div className="flex items-center gap-3">
            {profilePictureUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={profilePictureUrl}
                alt={igUsername ?? ""}
                className="h-12 w-12 rounded-full border border-border object-cover"
              />
            )}
            <div>
              <p className="font-normal">@{igUsername}</p>
              <p className="flex items-center gap-1.5 text-sm text-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--tone-lime)] ring-1 ring-ink/20" />
                Conectado
              </p>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--tone-lilac)] text-ink">
                <InstagramIcon />
              </span>
              <p className="text-sm text-foreground/70">
                {wasConnectedBefore
                  ? "A conexão com o Instagram caiu (sessão revogada pelo Meta) — reconecte pra voltar a funcionar."
                  : "Nenhuma conta do Instagram conectada ainda."}
              </p>
            </div>
            <a
              href={authorizeUrl}
              className={buttonClass("primary") + " shrink-0"}
            >
              Conectar Instagram
            </a>
          </div>
        )}
      </section>

      <RangeFilter preset={preset} customMonth={customMonth} customYear={customYear} />

      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <StatTile tone="lilac" label="Automações ativas" value={`${stats.automationsActive}/${stats.automationsTotal}`} />
        <StatTile tone="lime" label="Formulários ativos" value={`${stats.formsActive}/${stats.formsTotal}`} />
        <StatTile label={`Comentários respondidos (${periodLabel})`} value={stats.commentsAnswered} />
        <StatTile label={`Cliques no link (${periodLabel})`} value={stats.clicks} />
        <StatTile tone="blue" label={`Leads via formulário (${periodLabel})`} value={stats.leadsViaForms} />
        <StatTile
          tone="orange"
          label={`Taxa de conversão (${periodLabel})`}
          value={stats.conversionRate !== null ? `${stats.conversionRate}%` : "—"}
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

      {leadJourney.rows.length > 0 && (
      <CollapsibleCard
        title="Jornada dos leads"
        description={
          leadJourney.total > leadJourney.rows.length
            ? `${leadJourney.rows.length} mais recentes de ${leadJourney.total} — ${periodLabel}`
            : `${periodLabel}, do mais recente pro mais antigo`
        }
        defaultOpen={false}
      >
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs font-normal text-foreground/50">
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
                        <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-current px-3 py-0.5 text-xs font-light">
                          {row.formName} · {row.formAt && new Date(row.formAt).toLocaleDateString("pt-BR")}
                        </span>
                      ) : (
                        <span className="whitespace-nowrap rounded-full bg-field px-3 py-0.5 text-xs font-light text-foreground/60">
                          Ainda não preencheu
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
      </CollapsibleCard>
      )}

      {(hasMessages || hasLeads) && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {hasMessages && (
            <Card title="Mensagens enviadas" description={breakdownDescription}>
              <BarChart data={messages} />
            </Card>
          )}
          {hasLeads && (
            <Card title="Leads capturados" description={breakdownDescription}>
              <BarChart data={leadsBreakdown} />
            </Card>
          )}
        </div>
      )}

      {topFunnels.length > 0 && (
        <Card title="Formulários com mais leads" description={`Top 5 — ${periodLabel}`}>
          <RankBars data={topFunnels.map((f) => ({ label: f.name, value: f.value }))} />
        </Card>
      )}
    </>
  );
}
