# Central de Funis de Chat

Transformar o projeto numa central onde cada funil é um link próprio: o visitante passa pelo chat do Marcos, vê o loader da 29 e é redirecionado para o link de resultado configurado.

## O que fica e o que sai

Fica: o chat de qualificação (`QualifyChat`) e o loader da marca (`BrandLoader`).
Sai: a landing page `/lp` e tudo que só existe para ela (componentes e assets exclusivos: carrossel de jornada, marquee de tecnologias, imagens da LP, arquivos de i18n não usados).

## Rotas

- `/` — tela de entrada do dashboard (pede a senha única).
- `/admin` — dashboard protegido por senha (`V1nteN0ve9@`), guardado em sessão do navegador.
- `/f/:slug` — funil público: chat → loader → redirecionamento para o link de resultado daquele funil.
- Slug inexistente ou inativo: mensagem simples de "funil não encontrado".

## Dashboard

- Formulário para criar funil: nome interno + link de resultado (URL externa, validada como http/https).
- Lista dos funis com: nome, link de resultado, link público gerado (`/f/slug`) com botão de copiar, contagem de leads, editar, ativar/desativar e excluir.
- Página de leads por funil: nome, empresa, faturamento, e-mail, uso de IA, WhatsApp e data.

## Chat e leads

- Perguntas iguais em todos os funis (as 6 atuais).
- Ao concluir o chat: grava o lead no banco (vinculado ao funil) e continua enviando para a mesma planilha do Google Sheets, agora com o nome do funil no campo de origem.
- Depois do loader, redireciona o navegador para o link de resultado.

## Detalhes técnicos

- Tabelas novas no backend:
  - `funnels`: id, slug único, nome, destination_url, ativo, created_at.
  - `funnel_leads`: id, funnel_id, nome, empresa, faturamento, email, ia, whatsapp, created_at.
- Leitura pública apenas dos funis ativos (para resolver o slug) e inserção pública de leads; leitura de leads e escrita de funis só via edge function protegida pela senha.
- Edge function `admin-funnels`: valida a senha (armazenada como secret no backend, não no código do frontend) e executa criar/listar/editar/excluir funis e listar leads com a chave de serviço.
- Frontend: `ChatPage` passa a receber o funil pelo slug; `LandingPage.tsx` e componentes órfãos removidos; constantes `SHEETS_ENDPOINT`/`LEAD_KEY` movidas para `src/lib/leads.ts`.
- Rotas em `App.tsx` atualizadas; título e meta description ajustados para a central de funis.
