import Link from "next/link";
import type { Automation } from "@/lib/types";
import { ArrowButton, Body, buttonClass, CardStack, H1, Surface, Tag } from "@/components/ds";

type Action = () => void | Promise<void>;
export type AutomationStats = Record<string, { comments: number; clicks: number }>;

const linkAction = "rounded-full px-3 py-2 text-sm underline-offset-4 hover:underline";

export default function AutomationsView({
  automations,
  stats,
  toggleFor,
  deleteFor,
}: {
  automations: Automation[];
  stats: AutomationStats;
  toggleFor?: (a: Automation) => Action;
  deleteFor?: (a: Automation) => Action;
}) {
  return (
    <>
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <H1>Automações</H1>
          <Body className="mt-2 max-w-xl text-foreground/60">
            Comentário ou DM com a palavra-chave certa vira mensagem automática.
          </Body>
        </div>
        <Link href="/automations/new" className={buttonClass("primary")}>
          Nova automação
        </Link>
      </header>

      {automations.length === 0 ? (
        <Surface className="text-center">
          <Body className="text-foreground/60">Nenhuma automação criada ainda.</Body>
          <Link href="/automations/new" className={buttonClass("primary") + " mt-4"}>
            Criar a primeira automação
          </Link>
        </Surface>
      ) : (
        <CardStack
          items={automations.map((a) => {
            const st = stats[a.id] ?? { comments: 0, clicks: 0 };
            const rate = st.comments > 0 ? Math.round((st.clicks / st.comments) * 100) : null;
            return {
              title: a.name,
              aside: a.active ? "ativa" : "pausada",
              children: (
                <>
                  {a.trigger_comment && <Tag>Comentário</Tag>}
                  {a.trigger_story_reply && <Tag>Story</Tag>}
                  {a.trigger_dm && <Tag>DM</Tag>}
                  {a.keywords.slice(0, 3).map((k) => <Tag key={k}>{k}</Tag>)}
                  <Tag>{st.comments} comentários</Tag>
                  <Tag>{st.clicks} cliques</Tag>
                  {rate !== null && <Tag>{rate}% de clique</Tag>}
                  {toggleFor && (
                    <form action={toggleFor(a)}>
                      <button type="submit" className={linkAction}>{a.active ? "Pausar" : "Ativar"}</button>
                    </form>
                  )}
                  {deleteFor && (
                    <form action={deleteFor(a)}>
                      <button type="submit" className={linkAction}>Excluir</button>
                    </form>
                  )}
                  <span className="ml-auto"><ArrowButton href={`/automations/${a.id}`} label={`Editar ${a.name}`} /></span>
                </>
              ),
            };
          })}
        />
      )}
    </>
  );
}
