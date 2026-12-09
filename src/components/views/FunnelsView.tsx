import Link from "next/link";
import type { Funnel } from "@/lib/types";
import { ArrowButton, Body, buttonClass, CardStack, H1, Surface, Tag, Caption } from "@/components/ds";
import CopyButton from "@/components/CopyButton";
import CopyLinkButton from "@/components/CopyLinkButton";

type Action = () => void | Promise<void>;

const linkAction = "rounded-full px-3 py-2 text-sm underline-offset-4 hover:underline";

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
          items={funnels.map((f) => ({
            title: f.name,
            aside: f.active ? "ativo" : "inativo",
            children: (
              <>
                <Tag>{f.lead_count ?? 0} leads</Tag>
                <Tag>/f/{f.slug}</Tag>
                <CopyLinkButton slug={f.slug} />
                {toggleFor && (
                  <form action={toggleFor(f)}>
                    <button type="submit" className={linkAction}>{f.active ? "Desativar" : "Ativar"}</button>
                  </form>
                )}
                {deleteFor && (
                  <form action={deleteFor(f)}>
                    <button type="submit" className={linkAction}>Excluir</button>
                  </form>
                )}
                <span className="ml-auto"><ArrowButton href={`/funnels/${f.id}`} label={`Abrir ${f.name}`} /></span>
              </>
            ),
          }))}
        />
      )}
    </>
  );
}
