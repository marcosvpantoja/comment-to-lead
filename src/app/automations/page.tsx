import Link from "next/link";
import {
  listAutomations,
  deleteAutomation,
  toggleAutomation,
  getAutomationStats,
} from "@/app/actions/automations";
import { getMediaThumbnails } from "@/app/actions/config";
import AppShell from "@/components/AppShell";
import { CommentIcon, DmIcon, ImagesIcon, StoryIcon } from "@/components/icons";

export const dynamic = "force-dynamic";

function StatTile({
  value,
  label,
  accent,
}: {
  value: number | string;
  label: string;
  accent?: boolean;
}) {
  return (
    <div className="flex flex-1 flex-col gap-0.5 px-4 py-2.5">
      <span className={`text-base font-semibold ${accent ? "text-brand" : "text-foreground"}`}>
        {value}
      </span>
      <span className="text-xs text-foreground/50">{label}</span>
    </div>
  );
}

export default async function AutomationsPage() {
  const [automations, stats] = await Promise.all([listAutomations(), getAutomationStats()]);

  const mediaIds = automations
    .map((a) => a.specific_media_id)
    .filter((id): id is string => Boolean(id));
  const thumbnails = await getMediaThumbnails(mediaIds);

  return (
    <AppShell>
      <header className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight">Automações</h1>
        <p className="mt-1 text-sm text-foreground/60">
          Comentário ou DM com a palavra-chave certa vira mensagem automática.
        </p>
      </header>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-foreground/80">Suas automações</h2>
        <Link
          href="/automations/new"
          className="brand-gradient rounded-lg px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-90"
        >
          + Nova automação
        </Link>
      </div>

      {automations.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-10 text-center">
          <p className="text-sm text-foreground/60">Nenhuma automação criada ainda.</p>
          <Link
            href="/automations/new"
            className="mt-3 inline-block text-sm font-semibold text-brand hover:underline"
          >
            Criar a primeira automação
          </Link>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {automations.map((a) => {
            const toggle = toggleAutomation.bind(null, a.id, !a.active);
            const del = deleteAutomation.bind(null, a.id);
            const thumb = a.specific_media_id ? thumbnails[a.specific_media_id] : undefined;
            const automationStats = stats[a.id] ?? { comments: 0, clicks: 0 };
            const conversionRate =
              automationStats.comments > 0
                ? Math.round((automationStats.clicks / automationStats.comments) * 100)
                : null;

            return (
              <li key={a.id} className="rounded-xl border border-border bg-surface p-4 shadow-sm">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-center gap-3">
                    {a.specific_media_id ? (
                      thumb?.thumbnail_url || thumb?.media_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={thumb.thumbnail_url ?? thumb.media_url}
                          alt={thumb.caption ?? a.name}
                          className="h-12 w-12 shrink-0 rounded-lg border border-border object-cover"
                        />
                      ) : (
                        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-border bg-foreground/5 text-xs text-foreground/40">
                          ?
                        </span>
                      )
                    ) : (
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-dashed border-border text-foreground/30">
                        <ImagesIcon />
                      </span>
                    )}

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="truncate font-semibold">{a.name}</p>
                        <span
                          className={
                            "shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold " +
                            (a.active
                              ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                              : "bg-foreground/10 text-foreground/50")
                          }
                        >
                          {a.active ? "Ativa" : "Pausada"}
                        </span>
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        {a.trigger_comment && (
                          <span className="flex items-center gap-1 rounded-full bg-brand/10 px-2 py-1 text-xs font-medium text-brand">
                            <CommentIcon /> Comentário
                          </span>
                        )}
                        {a.trigger_story_reply && (
                          <span className="flex items-center gap-1 rounded-full bg-brand/10 px-2 py-1 text-xs font-medium text-brand">
                            <StoryIcon /> Story
                          </span>
                        )}
                        {a.trigger_dm && (
                          <span className="flex items-center gap-1 rounded-full bg-brand/10 px-2 py-1 text-xs font-medium text-brand">
                            <DmIcon /> DM
                          </span>
                        )}
                        {a.keywords.slice(0, 3).map((k) => (
                          <span
                            key={k}
                            className="rounded-full bg-foreground/5 px-2 py-1 text-xs text-foreground/60"
                          >
                            {k}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-1 text-sm">
                    <Link
                      href={`/automations/${a.id}`}
                      className="rounded-lg px-3 py-1.5 font-medium text-foreground/70 transition-colors hover:bg-foreground/5"
                    >
                      Editar
                    </Link>
                    <form action={toggle}>
                      <button
                        type="submit"
                        className="rounded-lg px-3 py-1.5 font-medium text-foreground/70 transition-colors hover:bg-foreground/5"
                      >
                        {a.active ? "Pausar" : "Ativar"}
                      </button>
                    </form>
                    <form action={del}>
                      <button
                        type="submit"
                        className="rounded-lg px-3 py-1.5 font-medium text-red-600 transition-colors hover:bg-red-500/10 dark:text-red-400"
                      >
                        Excluir
                      </button>
                    </form>
                  </div>
                </div>

                <div className="mt-3 flex divide-x divide-border overflow-hidden rounded-lg bg-foreground/[0.03]">
                  <StatTile value={automationStats.comments} label="comentários respondidos" />
                  <StatTile value={automationStats.clicks} label="cliques no botão" />
                  {conversionRate !== null && (
                    <StatTile value={`${conversionRate}%`} label="taxa de clique" accent />
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </AppShell>
  );
}
