# Changelog

Todas as mudanças relevantes do projeto, por versão, com a data do commit que a fecha. A lista completa de commits, com horário e tamanho de cada versão, está em [`docs/linha-do-tempo.md`](docs/linha-do-tempo.md) (gerada por `npm run timeline`). As decisões de produto, com antes, depois, motivo e fonte, estão em [`docs/evolucao.md`](docs/evolucao.md).

Versionamento: `0.x` enquanto a entrega 1 (sessões, lembretes condicionais, painel de abandono) estiver só especificada. A `1.0.0` será a primeira versão com ela implementada.

## [0.9.1] · 2026-12-09

- **Licença MIT** (`LICENSE`): qualquer pessoa pode usar, copiar e modificar o código, mantendo o aviso de autoria.

## [0.9.0] · 2026-12-09

- README de produto com animações (fluxo, arquitetura, instalação e números do sistema anterior) e índice.
- Versionamento: tags por versão, releases no GitHub, este changelog, linha do tempo gerada do git e versão publicada visível no menu lateral.
- `CONTRIBUTING.md` com o ritual de registro da evolução.

## [0.8.0] · 2026-12-09

- **Trello:** um cartão por lead, criado no comentário (lista Perfil Selecionado) e atualizado ao concluir o formulário. Vínculo em `contacts.trello_card_id`. Script `npm run trello:check`.
- A integração antiga (Apps Script que enviava e-mail ao quadro) foi removida.

## [0.7.0] · 2026-12-09

Primeira instalação real, de ponta a ponta, e as correções que ela trouxe.

- **Corrigido:** laço de respostas. A resposta pública voltava pelo webhook como comentário novo e a automação respondia a si mesma. Comentários da própria conta agora são ignorados.
- **Corrigido:** hora na planilha usava o fuso do servidor (UTC); agora Brasília.
- **Layout:** rolagem normal da página, menu lateral com Sair sempre visível, toggle sem pulo de tela, lista compacta no lugar do menu nativo.
- **Carregamento:** feedback imediato no toque (menu, rotas e botões de ação).
- **IA:** a resposta pública gera uma única linha.
- **Chat:** sem foto do atendente.
- **Guia de instalação:** 13 correções do relatório da instalação real.

## [0.6.0] · 2026-12-09

- **Instalação assistida por agente:** o agente cria os recursos e a pessoa só entra, passa pelo segundo fator e aprova. Scripts `setup`, `migrate` e `check`, e `.env.example` versionado.
- **Planilha de leads** criada pelo agente com o Apps Script (`clasp`), uma linha por lead.
- Publicação sem criar GitHub, repositório ou fork.
- Nova logo e branding book.

## [0.5.0] · 2026-12-09

- **Design system** (tokens, componentes e vitrine) e **front completo**: dashboard, automações, formulários e chat de qualificação.
- Logo própria, tela de preparação personalizada (no lugar do contador da 29Tech) e **modo demonstração** para navegar sem banco.

## [0.4.0] · 2026-12-09

- Estudo de caso, parte 2: hipótese de IA avaliada, plano de validação, entrega 2 e plano de lançamento.

## [0.3.0] · 2026-12-01

- Estudo de caso, parte 1: diagnóstico, persona, métricas, estratégia, arquitetura, requisitos e design conversacional.
- Projeto renomeado para `comment-to-lead` (2026-11-30).

## [0.2.0] · 2026-11-27

- Automação de Instagram completa sobre a Central de Funis: comentário, DM, lembretes, formulário em chat e dashboard (Next.js, Supabase, Meta).

## [0.1.0] · 2026-08-06

- Central de Funis: chat de qualificação antes do conteúdo final. Também preservada na tag `v0-central-de-funis`.
