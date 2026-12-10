<p align="center">
  <img src="docs/readme/hero.svg" alt="comment-to-lead: do comentário no Instagram ao lead qualificado" width="100%">
</p>

# comment-to-lead

Automação de Instagram que leva uma pessoa **do comentário ao lead qualificado**: ela comenta uma palavra-chave, recebe uma DM, preenche um formulário em formato de chat, libera o material, e o lead cai na sua planilha e no seu Trello.

## Para uso local, já pronto para agentes (MCP)

- **É a sua cópia, não um serviço.** Cada pessoa instala o próprio sistema: banco no seu projeto Supabase, app na sua conta da Vercel, ligado ao seu Instagram profissional. Nada passa por servidor de terceiros e não há conta compartilhada.
- **Projetado para ser instalado e operado por um agente.** O guia foi escrito para agentes que usam ferramentas **MCP** (Supabase, Vercel, Google Sheets, GitHub) e linhas de comando. O agente cria os recursos, lê as chaves e as grava; você só entra nas contas, passa pelo segundo fator e aprova permissões. Segredos nunca passam pelo chat.
- **Atenção:** o app em si não é um servidor MCP. O que é feito para agentes é a **instalação** (`AGENTS.md` e `INSTALL.md`) e os comandos de conferência (`npm run check`).

## Como funciona

1. A pessoa comenta uma palavra-chave no seu post (ou responde a um story, ou manda DM).
2. Recebe uma DM pedindo para seguir a conta, com um botão. O toque abre a janela de 24 horas da Meta.
3. O sistema envia o link do formulário e até três lembretes, em horários que você define.
4. O formulário abre em formato de chat, dentro do Instagram. O material só é liberado depois dele.
5. O lead vira uma linha na planilha e **um cartão no Trello**, criado no comentário e atualizado quando o formulário é concluído.

## Telas

| Dashboard | Automações |
|---|---|
| ![Dashboard](docs/design/tela-dashboard.png) | ![Automações](docs/design/tela-automacoes.png) |
| **Formulários** | **Chat de qualificação** |
| ![Formulários](docs/design/tela-formularios.png) | ![Chat](docs/design/tela-chat.png) |

## Instalar

O caminho recomendado é pedir ao seu agente (Claude Code ou outro com acesso ao terminal e ao navegador):

> Instale o comment-to-lead seguindo a seção "Instalação assistida por agente" do `INSTALL.md`.

Para só experimentar, sem configurar nada (dados fictícios, em memória):

```bash
git clone https://github.com/marcosvpantoja/comment-to-lead.git
cd comment-to-lead
npm install
npm run setup
npm run dev
```

O passo a passo completo, com o que cada ferramenta faz e onde a pessoa precisa agir, está em [`INSTALL.md`](INSTALL.md). Depois de instalar, `npm run check -- --app <endereço> --meta` confere tudo.

## O que se conecta

| Peça | Para quê | Obrigatória |
|---|---|---|
| Instagram profissional + app da Meta | Receber comentários e enviar DMs | Sim |
| Supabase | Banco de dados e agendador dos lembretes | Sim |
| Vercel | Hospedar o app | Sim |
| Planilha do Google (Apps Script) | Uma linha por lead, atualizada ao concluir o formulário | Opcional |
| Trello | Um cartão por lead, na lista de entrada do seu quadro | Opcional |
| Groq | Botão "Escrever com IA", que sugere o texto da resposta, da DM e dos lembretes | Opcional |

## Números do sistema anterior

O sistema vem de um uso real: a [29Tech](https://vintenove.com) o usa para atrair PMEs com conteúdo. Estes são os números agregados, sem nenhum dado pessoal, de julho a novembro de 2026:

| Mês | Contatos no Instagram | Leads no chat |
|---|---|---|
| Jul/2026 | 92 | n/d |
| Ago/2026 | 493 | 52 |
| Set/2026 | 522 | 84 |
| Out/2026 | 295 | 26 |
| Nov/2026 (parcial) | 660 | 70 |
| **Total** | **2.062** | **232** |

- **Conversão:** cerca de 10% dos contatos viram lead (210 dos 232 leads têm origem rastreada em um contato do Instagram).
- **Volume:** cerca de dois leads por dia.
- **Concentração:** 96% dos leads (223 de 232) vêm de um único funil, o que sugere que o tema do material pesa mais do que o desenho do chat. É uma hipótese ainda a validar.

**O que o sistema antigo não media** (e portanto não há número):

- **Taxa de resposta dos leads à abordagem do time.** A abordagem acontece fora do sistema, e não existia registro da resposta. A métrica principal do estudo de caso depende disso e ficou sem valor.
- **Abandono do formulário.** O lead só era gravado quando o chat terminava, então não há taxa de conclusão nem abandono por pergunta.
- **Contatos inválidos.** Não havia validação de contato no servidor.
- **Uso da IA.** O botão "Escrever com IA" só gera texto para o campo, e o sistema não registra quantas vezes foi usado nem quanto do texto foi aproveitado. Já a IA que **classificaria as respostas ao lembrete** é só uma hipótese avaliada em `docs/etapas/06-hipotese-ia.md`, com critérios de sucesso que são palpites, e não foi construída.

Os números e as lacunas estão detalhados em [`docs/etapas/00-diagnostico.md`](docs/etapas/00-diagnostico.md) e [`docs/etapas/01-metricas.md`](docs/etapas/01-metricas.md).

## Estudo de caso

O repositório também documenta o raciocínio de produto, arquitetura e design para evoluir o sistema. Cada mudança de rumo está registrada com o que era antes, o que ficou, o motivo e a fonte, em [`docs/evolucao.md`](docs/evolucao.md).

<details>
<summary>Ordem de leitura</summary>

1. [`docs/etapas/00-diagnostico.md`](docs/etapas/00-diagnostico.md): ponto de partida, números e hipóteses.
2. [`docs/persona.md`](docs/persona.md): quem usa o sistema e quais dores foram relatadas.
3. [`docs/etapas/01-metricas.md`](docs/etapas/01-metricas.md): métrica principal e árvore de métricas.
4. [`docs/etapas/02-estrategia-e-priorizacao.md`](docs/etapas/02-estrategia-e-priorizacao.md): o que entra primeiro e o que fica de fora.
5. [`docs/etapas/03-arquitetura.md`](docs/etapas/03-arquitetura.md): o que o código já faz, dez decisões e o diagrama.
6. [`docs/etapas/04-requisitos.md`](docs/etapas/04-requisitos.md): seis histórias com critérios de aceite.
7. [`docs/etapas/05-design-conversacional.md`](docs/etapas/05-design-conversacional.md): privacidade e texto do lembrete.
8. [`docs/etapas/06-hipotese-ia.md`](docs/etapas/06-hipotese-ia.md): hipótese de IA, critérios de sucesso e plano de avaliação.
9. [`docs/etapas/07-plano-de-validacao.md`](docs/etapas/07-plano-de-validacao.md): como testar cada hipótese.
10. [`docs/etapas/08-entrega-2.md`](docs/etapas/08-entrega-2.md): itens da entrega 2, ordem e condições.
11. [`docs/etapas/09-lancamento.md`](docs/etapas/09-lancamento.md): lançamento em duas fases, riscos e reversão.
12. [`docs/competencias.md`](docs/competencias.md): o que o estudo demonstra em cada papel e os limites.
13. [`docs/design/design-system.md`](docs/design/design-system.md) e [`docs/branding/branding-book.md`](docs/branding/branding-book.md): design system e marca.

</details>

## O que está pronto e o que é plano

| | Estado |
|---|---|
| Código em `src/` e `supabase/` | **Em uso.** Next.js, Supabase, webhooks da Meta, painel, formulários em chat, planilha, Trello |
| Instalação assistida por agente | **Testada de ponta a ponta** em uma instalação real. Os passos da Meta ainda pedem cuidado: o app em modo de desenvolvimento com contas de terceiros **não foi testado** |
| Entrega 1 (sessões, lembretes condicionais, painel de abandono) | **Não implementada.** Está especificada, ainda não construída. Hoje os lembretes saem mesmo para quem já concluiu o formulário |
| Documentos em `docs/` | **Escritos.** Diagnóstico, persona, métricas, estratégia, arquitetura, histórias e design |

## Limites

- **Evidência pequena.** Cerca de 2.000 contatos e 232 leads, com 96% em um único funil. As personas vêm de relato do dono do produto, sem entrevistas.
- **Sem metas.** As metas das métricas só serão fixadas depois de quatro semanas de medição.
- **Meta.** Automação de comentários e DMs exige cuidado: uma restrição de conta é difícil de reverter. O guia manda parar e relatar, e não improvisar, quando a Meta recusa algo.
- **Segurança.** O painel usa uma senha única, sem limite de tentativas, e o segredo do agendador vai na URL. As dívidas técnicas conhecidas estão em `docs/etapas/03-arquitetura.md` e em `INSTALL.md`.

## Histórico

A primeira versão era a Central de Funis, só com o formulário de qualificação, preservada na tag `v0-central-de-funis`. A versão atual é a automação de Instagram completa, que a sucedeu.
