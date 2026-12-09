import Link from "next/link";
import type { Funnel } from "@/lib/types";
import { ArrowButton, Body, buttonClass, CardStack, H1, IconButton, Pause, Play, Surface, Tag, Trash2, Caption } from "@/components/ds";
import CopyButton from "@/components/CopyButton";
import CopyLinkButton from "@/components/CopyLinkButton";

type Action = () => void | Promise<void>;

export default function FunnelsView({
  funnels,
  siteUrl,
  toggleFor,
  deleteFor,
}: {
  funnels: Funnel[];
  siteUrl: string;
  toggleFor?: (f: Funnel) => Action;
  deleteFor?: (f: Funnel) => Action;
}) {
  return (
    <>
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <H1>Formulários</H1>
          <Body className="mt-2 max-w-xl text-foreground/60">
            Cole o link de resultado e receba um link com o chat de qualificação na frente.
          </Body>
        </div>
        <Link href="/funnels/new" className={buttonClass("primary")}>
          Novo formulário
        </Link>
      </header>

      <Surface className="mb-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <Caption>Link da página de captura</Caption>
            <code className="mt-1 block truncate text-base font-light">{siteUrl}</code>
          </div>
          <CopyButton text={siteUrl} />
        </div>
        <Caption className="mt-3 block">Lembrete: adicione esse link no hyperlink do documento.</Caption>
      </Surface>

      {funnels.length === 0 ? (
        <Surface className="text-center">
          <Body className="text-foreground/60">Nenhum formulário criado ainda.</Body>
          <Link href="/funnels/new" className={buttonClass("primary") + " mt-4"}>
            Criar o primeiro formulário
          </Link>
        </Surface>
      ) : (
        <CardStack
          compact
          items={funnels.map((f) => ({
            title: f.name,
            aside: f.active ? "ativo" : "inativo",
            actions: (
              <div className="flex items-center gap-2">
                {toggleFor && (
                  <form action={toggleFor(f)}>
                    <IconButton
                      icon={f.active ? <Pause size={20} strokeWidth={1.5} /> : <Play size={20} strokeWidth={1.5} />}
                      label={f.active ? "Desativar" : "Ativar"}
                    />
                  </form>
                )}
                {deleteFor && (
                  <form action={deleteFor(f)}>
                    <IconButton icon={<Trash2 size={20} strokeWidth={1.5} />} label="Excluir" />
                  </form>
                )}
                <ArrowButton href={`/funnels/${f.id}`} label={`Abrir ${f.name}`} />
              </div>
            ),
            children: (
              <>
                <Tag small>{f.lead_count ?? 0} leads</Tag>
                <Tag small>/f/{f.slug}</Tag>
                <CopyLinkButton slug={f.slug} />
              </>
            ),
          }))}
        />
      )}
    </>
  );
}
