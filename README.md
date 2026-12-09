# comment-to-lead

Estudo de caso de produto sobre uma automação de Instagram que leva uma pessoa do comentário ao lead qualificado: comentário com palavra-chave, DM, formulário em formato de chat, material liberado e convite comercial.

O sistema é usado de verdade pela [29Tech](https://vintenove.com) para atrair PMEs com conteúdo. O repositório reúne o código em uso e o raciocínio de produto, arquitetura e design para evoluí-lo.

## O que existe e o que ainda é plano

| | Estado |
|---|---|
| Código em `src/` e `supabase/` | **Em uso.** Next.js, Supabase, webhooks da Meta |
| Documentos em `docs/` | **Escritos.** Diagnóstico, persona, métricas, estratégia, arquitetura, histórias e design da entrega 1 |
| Entrega 1 (sessões, lembretes condicionais, painel) | **Não implementada.** Está especificada, ainda não construída |

O que o repositório mostra é o processo de decidir: cada mudança de rumo está registrada com o que era antes, o que ficou, o motivo e a fonte.

## Problema

A passagem do lead ao time perde valor. O contato informado nem sempre é real, e quando é real chega frio, porque a abordagem é manual e sem medição de tempo. Quem abandona o formulário não deixa rastro, e os lembretes saem até para quem já concluiu.

## Como ler

Na ordem:

1. [`docs/etapas/00-diagnostico.md`](docs/etapas/00-diagnostico.md): ponto de partida, números e hipóteses.
2. [`docs/persona.md`](docs/persona.md): quem usa o sistema e quais dores foram relatadas.
3. [`docs/etapas/01-metricas.md`](docs/etapas/01-metricas.md): métrica principal e árvore de métricas.
4. [`docs/etapas/02-estrategia-e-priorizacao.md`](docs/etapas/02-estrategia-e-priorizacao.md): o que entra primeiro e o que fica de fora.
5. [`docs/etapas/03-arquitetura.md`](docs/etapas/03-arquitetura.md): o que o código já faz, dez decisões e o diagrama.
6. [`docs/etapas/04-requisitos.md`](docs/etapas/04-requisitos.md): seis histórias com critérios de aceite.
7. [`docs/etapas/05-design-conversacional.md`](docs/etapas/05-design-conversacional.md): privacidade e texto do lembrete.
8. [`docs/etapas/06-hipotese-ia.md`](docs/etapas/06-hipotese-ia.md): hipótese de IA, critérios de sucesso e plano de avaliação.
9. [`docs/etapas/07-plano-de-validacao.md`](docs/etapas/07-plano-de-validacao.md): como testar cada hipótese e o que decidiria.
10. [`docs/etapas/08-entrega-2.md`](docs/etapas/08-entrega-2.md): itens da entrega 2, ordem e condições para entrar.
11. [`docs/etapas/09-lancamento.md`](docs/etapas/09-lancamento.md): lançamento em duas fases, riscos e reversão.
12. [`docs/competencias.md`](docs/competencias.md): o que o estudo demonstra em cada papel e onde estão os limites.
13. [`docs/evolucao.md`](docs/evolucao.md): todas as decisões, com antes, depois, motivo e fonte.

## Limites do estudo

- **Evidência pequena.** Os números são agregados e sem dado pessoal: cerca de 2.000 contatos e 232 leads de julho a novembro de 2026, com 96% dos leads em um único funil. As personas vêm de relato do dono do produto, sem entrevistas.
- **Sem metas.** As metas das métricas só serão fixadas depois de quatro semanas de medição.
- **A métrica principal fica fora do sistema.** "Conversas comerciais por semana" depende da abordagem, que ocorre fora do sistema.
- **Dívida técnica conhecida e pública.** O código em uso tem fraquezas descritas em `docs/etapas/03-arquitetura.md`, com prazo de correção.

## Histórico

A primeira versão do repositório era a Central de Funis, só com o formulário de qualificação, preservada na tag `v0-central-de-funis`. A versão atual é a automação de Instagram completa, que a sucedeu.

## Rodar localmente

Requer Node, um projeto Supabase e as variáveis de `.env.example`.

```bash
npm install
npm run dev
```

O esquema do banco está em `supabase/schema.sql`. O agendamento está em `supabase/cron.sql`, com segredos como marcadores a preencher.
