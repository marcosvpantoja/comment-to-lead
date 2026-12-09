import Link from "next/link";
import type { Automation } from "@/lib/types";
import { ArrowButton, Body, buttonClass, CardStack, H1, IconButton, Pause, Play, Surface, Tag, Trash2 } from "@/components/ds";

type Action = () => void | Promise<void>;
export type AutomationStats = Record<string, { comments: number; clicks: number }>;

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
                  <div className="mb-4 mt-1 flex basis-full flex-wrap gap-1.5">
                    {a.trigger_comment && <Tag small>Comentário</Tag>}
                    {a.trigger_story_reply && <Tag small>Story</Tag>}
                    {a.trigger_dm && <Tag small>DM</Tag>}
                    {a.keywords.slice(0, 3).map((k) => <Tag small key={k}>{k}</Tag>)}
                    <Tag small>{st.comments} comentários</Tag>
                    <Tag small>{st.clicks} cliques</Tag>
                    {rate !== null && <Tag small>{rate}% de clique</Tag>}
                  </div>
                  <div className="ml-auto flex items-center gap-2">
                    {toggleFor && (
                      <form action={toggleFor(a)}>
                        <IconButton icon={a.active ? <Pause size={20} strokeWidth={1.5} /> : <Play size={20} strokeWidth={1.5} />} label={a.active ? "Pausar" : "Ativar"} />
                      </form>
                    )}
                    {deleteFor && (
                      <form action={deleteFor(a)}>
                        <IconButton icon={<Trash2 size={20} strokeWidth={1.5} />} label="Excluir" />
                      </form>
                    )}
                    <ArrowButton href={`/automations/${a.id}`} label={`Editar ${a.name}`} />
                  </div>
                </>
              ),
            };
          })}
        />
      )}
    </>
  );
}
