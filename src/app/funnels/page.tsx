import Link from "next/link";
import { listFunnels, deleteFunnel, toggleFunnel } from "@/app/actions/funnels";
import AppShell from "@/components/AppShell";
import CopyLinkButton from "@/components/CopyLinkButton";
import CopyButton from "@/components/CopyButton";
import { UsersIcon, ExternalLinkIcon, BellIcon } from "@/components/icons";

export const dynamic = "force-dynamic";

const SITE_URL = process.env.CAPTURE_SITE_URL ?? "https://example.com";

export default async function FunnelsPage() {
  const funnels = await listFunnels();

  return (
    <AppShell>
      <header className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight">Formulários</h1>
        <p className="mt-1 text-sm text-foreground/60">
          Cole o link de resultado e receba um link com o chat de qualificação plugado na frente.
        </p>
      </header>

      <div className="mb-6 rounded-xl border border-border bg-surface p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-medium text-foreground">Link da página de captura</p>
            <code className="mt-0.5 block truncate text-xs text-foreground/60">{SITE_URL}</code>
          </div>
          <CopyButton text={SITE_URL} />
        </div>
        <div className="mt-3 flex items-center gap-2 rounded-lg bg-brand/10 px-3 py-2 text-xs font-medium text-brand">
          <BellIcon />
          Lembrete: adicione esse link no hyperlink do documento.
        </div>
      </div>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-foreground/80">Seus formulários</h2>
        <Link
          href="/funnels/new"
          className="brand-gradient rounded-lg px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-90"
        >
          + Novo formulário
        </Link>
      </div>

      {funnels.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-10 text-center">
          <p className="text-sm text-foreground/60">Nenhum formulário criado ainda.</p>
          <Link
            href="/funnels/new"
            className="mt-3 inline-block text-sm font-semibold text-brand hover:underline"
          >
            Criar o primeiro formulário
          </Link>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {funnels.map((f) => {
            const toggle = toggleFunnel.bind(null, f.id, !f.active);
            const del = deleteFunnel.bind(null, f.id);

            return (
              <li key={f.id} className="rounded-xl border border-border bg-surface p-4 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate font-semibold">{f.name}</p>
                      <span
                        className={
                          "shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold " +
                          (f.active
                            ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                            : "bg-foreground/10 text-foreground/50")
                        }
                      >
                        {f.active ? "Ativo" : "Inativo"}
                      </span>
                    </div>
                    <a
                      href={f.destination_url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-0.5 flex items-center gap-1 truncate text-xs text-foreground/50 hover:text-brand"
                    >
                      <ExternalLinkIcon />
                      {f.destination_url}
                    </a>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-1 text-sm">
                    <Link
                      href={`/funnels/${f.id}`}
                      className="flex items-center gap-1 rounded-lg px-3 py-1.5 font-medium text-foreground/70 transition-colors hover:bg-foreground/5"
                    >
                      <UsersIcon /> Leads ({f.lead_count ?? 0})
                    </Link>
                    <form action={toggle}>
                      <button
                        type="submit"
                        className="rounded-lg px-3 py-1.5 font-medium text-foreground/70 transition-colors hover:bg-foreground/5"
                      >
                        {f.active ? "Desativar" : "Ativar"}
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

                <div className="mt-3 flex items-center gap-2">
                  <code className="min-w-0 flex-1 truncate rounded-md bg-foreground/[0.04] px-3 py-2 text-xs text-foreground/70">
                    /f/{f.slug}
                  </code>
                  <CopyLinkButton slug={f.slug} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </AppShell>
  );
}
