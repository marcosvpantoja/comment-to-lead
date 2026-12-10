<p align="center">
  <img src="docs/readme/hero.svg" alt="comment-to-lead: do comentário no Instagram ao lead qualificado" width="100%">
</p>

<p align="center"><b>Automação de Instagram que leva uma pessoa do comentário ao lead qualificado.</b><br>
Para uso local, instalado por você e pronto para ser operado por agentes (MCP).</p>

| Para quê | Como roda | Estado |
|---|---|---|
| Responder comentários e DMs, qualificar em um chat e enviar o lead à planilha e ao Trello | Sua cópia: Supabase + Vercel + seu Instagram profissional | Em uso. Instalação testada de ponta a ponta |

## Índice

1. [O que é](#o-que-é)
2. [Como funciona](#como-funciona)
3. [Telas](#telas)
4. [Arquitetura](#arquitetura)
5. [Instalar](#instalar)
6. [O que se conecta](#o-que-se-conecta)
7. [Números do sistema anterior](#números-do-sistema-anterior)
8. [Estado e limites](#estado-e-limites)
9. [Evolução e versões](#evolução-e-versões)
10. [Estudo de caso](#estudo-de-caso)
11. [Licença](#licença)

## O que é

- **É a sua cópia, não um serviço.** Cada pessoa instala o próprio sistema: banco no seu projeto Supabase, app na sua conta da Vercel, ligado ao seu Instagram profissional. Nada passa por servidor de terceiros e não há conta compartilhada.
- **Projetado para ser instalado e operado por um agente.** O guia foi escrito para agentes que usam ferramentas **MCP** (Supabase, Vercel, Google Sheets, GitHub) e linhas de comando. O agente cria os recursos, lê as chaves e as grava; você só entra nas contas, passa pelo segundo fator e aprova permissões. Segredos nunca passam pelo chat.
- **Atenção:** o app em si não é um servidor MCP. O que é feito para agentes é a **instalação** (`AGENTS.md` e `INSTALL.md`) e os comandos de conferência (`npm run check`).

## Como funciona

<p align="center"><img src="docs/readme/fluxo.svg" alt="Cinco etapas: comentário, DM, link e lembretes, chat e lead" width="100%"></p>

1. A pessoa **comenta** uma palavra-chave no seu post (ou responde a um story, ou manda DM).
2. Recebe uma **DM** pedindo para seguir a conta, com um botão. O toque abre a janela de 24 horas da Meta.
3. O sistema envia o **link e até três lembretes**, em horários que você define.
4. O formulário abre em formato de **chat**, dentro do Instagram. O material só é liberado depois dele.
5. O **lead** vira uma linha na planilha e um cartão no Trello, criado no comentário e atualizado quando o formulário é concluído.

## Telas

| Dashboard | Automações |
|---|---|
| ![Dashboard](docs/design/tela-dashboard.png) | ![Automações](docs/design/tela-automacoes.png) |
| **Formulários** | **Chat de qualificação** |
| ![Formulários](docs/design/tela-formularios.png) | ![Chat](docs/design/tela-chat.png) |

## Arquitetura

<p align="center"><img src="docs/readme/arquitetura.svg" alt="Instagram e Meta, app na Vercel, Supabase, planilha e Trello" width="100%"></p>

| Peça | O que faz |
|---|---|
| **Meta (Instagram)** | Envia os comentários e mensagens por webhook; recebe as DMs e respostas públicas |
| **App na Vercel** | Next.js: webhook, painel, formulário em chat e botão "Escrever com IA" |
| **Supabase** | Banco, fila de envio com trava e agendador (`pg_cron`) que dispara o envio a cada minuto |
| **Planilha** | Uma linha por lead, atualizada ao concluir o formulário |
| **Trello** | Um cartão por lead no seu quadro |

O diagrama completo, com as dez decisões de arquitetura, está em [`docs/etapas/03-arquitetura.md`](docs/etapas/03-arquitetura.md).

## Instalar

<p align="center"><img src="docs/readme/instalacao.svg" alt="Agente instalando: Supabase, Vercel, agendador, Meta, planilha e Trello" width="100%"></p>

**Recomendado: peça ao seu agente** (Claude Code ou outro com acesso ao terminal e ao navegador):

> Instale o comment-to-lead seguindo a seção "Instalação assistida por agente" do `INSTALL.md`.

**Só para experimentar**, sem configurar nada (dados fictícios, em memória):

```bash
git clone https://github.com/marcosvpantoja/comment-to-lead.git
cd comment-to-lead
npm install
npm run setup
npm run dev
```

<details>
<summary>Comandos do projeto</summary>

| Comando | O que faz |
|---|---|
| `npm run setup` | Cria o `.env.local` e gera os segredos |
| `npm run dev` | Roda localmente (modo demonstração se não houver banco) |
| `npm run migrate` | Aplica o esquema no seu banco |
| `npm run check` | Confere variáveis, banco, agendador, planilha e, com `--app <endereço> --meta`, o app e a Meta |
| `npm run trello:check` | Confere a chave do Trello e grava o quadro e a lista |
| `npm run test:sheets` | Testa o envio de um lead à planilha |

</details>

O passo a passo completo, com o que cada ferramenta faz e onde a pessoa precisa agir, está em [`INSTALL.md`](INSTALL.md).

**Primeiro uso:** em *Formulários*, crie um formulário com o link do material; em *Automações*, crie uma automação com a palavra-chave e o link do formulário; comente a palavra-chave em um post, **de outra conta**.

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

O sistema vem de um uso real: a [29Tech](https://vintenove.com) o usa para atrair PMEs com conteúdo. Os números abaixo são agregados, sem nenhum dado pessoal, de julho a novembro de 2026.

<p align="center"><img src="docs/readme/numeros.svg" alt="Contatos e leads por mês, de julho a novembro de 2026" width="100%"></p>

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
- **Concentração:** 96% dos leads (223 de 232) vêm de um único funil. Isso sugere que o tema do material pesa mais do que o desenho do chat, mas é uma hipótese ainda a validar.

<details>
<summary><b>O que o sistema anterior não media</b> (taxa de resposta, abandono, uso da IA)</summary>

Estes itens **não têm número**, e o README não inventa nenhum:

- **Taxa de resposta dos leads à abordagem do time.** A abordagem acontece fora do sistema, e não existia registro da resposta. A métrica principal do estudo de caso depende disso.
- **Abandono do formulário.** O lead só era gravado quando o chat terminava, então não há taxa de conclusão nem abandono por pergunta.
- **Contatos inválidos.** Não havia validação de contato no servidor.
- **Uso da IA.** O botão "Escrever com IA" só gera texto para o campo, e o sistema não registra quantas vezes foi usado nem quanto do texto foi aproveitado. Já a IA que **classificaria as respostas ao lembrete** é só uma hipótese avaliada em [`docs/etapas/06-hipotese-ia.md`](docs/etapas/06-hipotese-ia.md), com critérios de sucesso que são palpites, e não foi construída.

Detalhes em [`docs/etapas/00-diagnostico.md`](docs/etapas/00-diagnostico.md) e [`docs/etapas/01-metricas.md`](docs/etapas/01-metricas.md).

</details>

## Estado e limites

| | Estado |
|---|---|
| Código em `src/` e `supabase/` | **Em uso.** Next.js, Supabase, webhooks da Meta, painel, formulários em chat, planilha, Trello |
| Instalação assistida por agente | **Testada de ponta a ponta** em uma instalação real. O app da Meta em modo de desenvolvimento com contas de terceiros **não foi testado** |
| Entrega 1 (sessões, lembretes condicionais, painel de abandono) | **Não implementada.** Está especificada. Hoje os lembretes saem mesmo para quem já concluiu o formulário |
| Documentos em `docs/` | **Escritos.** Diagnóstico, persona, métricas, estratégia, arquitetura, histórias e design |

- **Evidência pequena.** Cerca de 2.000 contatos e 232 leads, com 96% em um único funil. As personas vêm de relato do dono do produto, sem entrevistas.
- **Sem metas.** As metas das métricas só serão fixadas depois de quatro semanas de medição.
- **Meta.** Automação de comentários e DMs exige cuidado: uma restrição de conta é difícil de reverter. O guia manda parar e relatar, e não improvisar, quando a Meta recusa algo.
- **Segurança.** O painel usa uma senha única, sem limite de tentativas, e o segredo do agendador vai na URL. As dívidas técnicas estão em `docs/etapas/03-arquitetura.md` e em `INSTALL.md`.

## Evolução e versões

O desenvolvimento deixa rastro em quatro lugares, e cada versão tem **tag e release** no GitHub:

| Versão | Data | O que entrou |
|---|---|---|
| [`v0.9.1`](https://github.com/marcosvpantoja/comment-to-lead/releases/tag/v0.9.1) | 2026-12-09 | Licença MIT |
| [`v0.9.0`](https://github.com/marcosvpantoja/comment-to-lead/releases/tag/v0.9.0) | 2026-12-09 | README de produto, versionamento e rastros da evolução |
| [`v0.8.0`](https://github.com/marcosvpantoja/comment-to-lead/releases/tag/v0.8.0) | 2026-12-09 | Integração com o Trello: um cartão por lead |
| [`v0.7.0`](https://github.com/marcosvpantoja/comment-to-lead/releases/tag/v0.7.0) | 2026-12-09 | Primeira instalação real e correções (laço de respostas, hora, layout) |
| [`v0.6.0`](https://github.com/marcosvpantoja/comment-to-lead/releases/tag/v0.6.0) | 2026-12-09 | Instalação assistida por agente, planilha e branding book |
| [`v0.5.0`](https://github.com/marcosvpantoja/comment-to-lead/releases/tag/v0.5.0) | 2026-12-09 | Design system, front completo e modo demonstração |
| [`v0.4.0`](https://github.com/marcosvpantoja/comment-to-lead/releases/tag/v0.4.0) | 2026-12-09 | Estudo de caso, parte 2 (IA, validação, entrega 2, lançamento) |
| [`v0.3.0`](https://github.com/marcosvpantoja/comment-to-lead/releases/tag/v0.3.0) | 2026-12-01 | Estudo de caso, parte 1 (diagnóstico à arquitetura) |
| [`v0.2.0`](https://github.com/marcosvpantoja/comment-to-lead/releases/tag/v0.2.0) | 2026-11-27 | Automação de Instagram completa |
| [`v0.1.0`](https://github.com/marcosvpantoja/comment-to-lead/releases/tag/v0.1.0) | 2026-08-06 | Central de Funis |

- [`CHANGELOG.md`](CHANGELOG.md): o que mudou em cada versão.
- [`docs/linha-do-tempo.md`](docs/linha-do-tempo.md) e [`.json`](docs/linha-do-tempo.json): todos os commits, com data e hora, e o tamanho de cada versão (gerados do git por `npm run timeline`).
- [`docs/evolucao.md`](docs/evolucao.md): as decisões, com antes, depois, motivo e fonte.
- [`CONTRIBUTING.md`](CONTRIBUTING.md): como registrar cada mudança e publicar uma versão.

O app mostra a versão e o commit publicados no rodapé do menu lateral.

## Estudo de caso

O repositório também documenta o raciocínio de produto, arquitetura e design para evoluir o sistema. Cada mudança de rumo está registrada em [`docs/evolucao.md`](docs/evolucao.md). A primeira versão era a Central de Funis, preservada na tag `v0-central-de-funis` (a mesma `v0.1.0`).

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

## Licença

[MIT](LICENSE). Você pode usar, copiar e modificar o código, mantendo o aviso de autoria. Os documentos do estudo de caso seguem a mesma licença.
