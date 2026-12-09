# Instalação

Cada pessoa instala a própria cópia: o código vem do GitHub, o banco é um projeto Supabase seu e o app é publicado na sua conta da Vercel. Nada passa por um servidor de terceiros.

> **Verificação.** Os comandos `npm run setup` e `npm run check` foram testados. Os passos das telas da Meta, da Supabase e da Vercel **não foram executados de ponta a ponta** neste repositório; as interfaces mudam, então confira os nomes dos menus. O guia marca onde há dúvida.

## O que você precisa antes

| Item | Para quê | Custo |
|---|---|---|
| Node 20.9 ou superior e Git | Rodar e publicar o app | Grátis |
| Conta no [Supabase](https://supabase.com) | Banco de dados e agendador | Plano gratuito (pausa projetos sem uso) |
| Conta na [Vercel](https://vercel.com) | Hospedar o app com endereço público | Plano gratuito |
| Conta no [Meta for Developers](https://developers.facebook.com) | App que conecta ao Instagram | Grátis |
| Conta **profissional** do Instagram (comercial ou criador) | A conta que recebe os comentários | Grátis |
| Chave do [Groq](https://console.groq.com) | Botão "Escrever com IA" | Opcional |
| Conta do Google | Planilha de leads, criada pelo agente com o `clasp`; você só aprova | Opcional |

## Para experimentar sem configurar nada

```bash
git clone https://github.com/marcosvpantoja/comment-to-lead.git
cd comment-to-lead
npm install
npm run setup
npm run dev
```

Abra `http://localhost:3000` e entre com a `ADMIN_PASSWORD` que o `npm run setup` imprimiu. Sem banco configurado, o sistema entra em **modo demonstração**: dados fictícios em memória, que somem ao reiniciar. Esse modo só liga fora de produção e quando `NEXT_PUBLIC_SUPABASE_URL` está vazia.

## Passo a passo

### 1. Baixar e preparar

```bash
git clone https://github.com/marcosvpantoja/comment-to-lead.git
cd comment-to-lead
npm install
npm run setup
```

`npm run setup` cria o `.env.local`, gera `SESSION_SECRET`, `CRON_SECRET`, `META_WEBHOOK_VERIFY_TOKEN` e `ADMIN_PASSWORD`, e lista o que falta. **Resultado esperado:** o comando imprime a senha do painel e as variáveis que você ainda preenche.

### 2. Criar o banco (Supabase)

O sistema acessa o banco **só pelo servidor**, com a chave *service role*. A chave *anon* não é usada. As tabelas têm segurança por linha ligada e nenhuma política, então só o servidor consegue ler e gravar.

1. No Supabase, crie um projeto novo. Anote a **senha do banco** que você definir: ela não é mostrada de novo.
2. Em *Project Settings > API* (ou *Data API*), copie:
   - **Project URL** para `NEXT_PUBLIC_SUPABASE_URL`;
   - a chave **service_role** (não a *anon*) para `SUPABASE_SERVICE_ROLE_KEY`. Ela dá acesso total ao banco: nunca vai ao navegador nem ao GitHub.
3. Em *Project Settings > Database > Connection string*, copie a URI para `SUPABASE_DB_URL`, trocando `[YOUR-PASSWORD]` pela senha do banco.
   - Se o `npm run migrate` falhar por não conseguir conectar (comum em redes sem IPv6), use a opção **Session pooler** da mesma tela, em vez da conexão direta.
4. Aplique o esquema:

```bash
npm run migrate
```

**Resultado esperado:** `Schema aplicado com sucesso.` Dá para rodar de novo sem perder dados (o esquema usa `if not exists`). O esquema cria as tabelas `config`, `automations`, `followups`, `contacts`, `queue`, `funnels`, `funnel_leads`, `capture_page_visits` e `events`, e a função de trava da fila.

5. Confira a ligação com o banco:

```bash
npm run check
```

As seções **Supabase (API)** e **Banco** devem mostrar `ok`: a primeira prova que URL e chave service role são aceitas; a segunda, que a conexão e as tabelas existem.

### 3. Publicar o app (Vercel)

1. Suba o código para um repositório seu no GitHub (faça um fork do repositório original) e importe-o na Vercel.
2. Em *Settings > Environment Variables*, cadastre **todas** as variáveis do `.env.local`.
3. Publique. Anote o endereço, algo como `https://seu-app.vercel.app`.
4. Volte ao `.env.local` e à Vercel e preencha:
   - `INSTAGRAM_REDIRECT_URI` = `https://seu-app.vercel.app/api/oauth/callback`
   - `CAPTURE_SITE_URL` = endereço da página onde ficará o link de captura (pode ser o próprio app)
   - `CONTACT_EMAIL` = e-mail exibido na política de privacidade
5. Publique de novo, para a Vercel ler as variáveis.

**Resultado esperado:** `https://seu-app.vercel.app/login` abre e aceita a `ADMIN_PASSWORD`.

### 4. Ligar o agendador (Supabase)

O agendador envia as mensagens agendadas (lembretes) e renova o acesso ao Instagram. No *SQL Editor* do Supabase, abra `supabase/cron.sql`, troque `<APP_URL>` (sem `https://`) por `seu-app.vercel.app` e `<CRON_SECRET>` pelo valor do `.env.local`, e rode.

**Resultado esperado:** dois agendamentos criados (`drain-queue-every-minute` e `refresh-instagram-token-weekly`).

### 5. Conexão com a Meta

Este passo precisa de uma pessoa: o agente não consegue criar o app nem autorizar a conta. Ele conduz, valida cada etapa e para quando algo falha. Os nomes dos menus mudam com frequência; **o que importa são os valores**.

**Valores que a Meta pede, todos derivados do seu `.env.local`:**

| Campo na Meta | Valor |
|---|---|
| Redirect URI do OAuth | `INSTAGRAM_REDIRECT_URI` (`https://seu-app.vercel.app/api/oauth/callback`) |
| Callback URL do webhook | `https://seu-app.vercel.app/api/webhook` |
| Verify token do webhook | `META_WEBHOOK_VERIFY_TOKEN` |
| Campos do webhook | `comments` e `messages` |
| Permissões | `instagram_business_basic`, `instagram_business_manage_messages`, `instagram_business_manage_comments` |

**Roteiro, com a verificação de cada etapa:**

| # | Ação | Quem | Como saber que deu certo |
|---|---|---|---|
| 5.1 | A conta do Instagram é **profissional** (comercial ou criador) | Usuário | Configurações da conta no Instagram mostram "Conta profissional" |
| 5.2 | Em Meta for Developers, criar um app do tipo **Business** e adicionar o produto **Instagram** com login do Instagram | Usuário | O painel do app mostra "Instagram" nos produtos |
| 5.3 | Copiar o **ID do app do Instagram** e a **chave secreta** (o ID do app do Instagram é diferente do ID do app da Meta) para `INSTAGRAM_APP_ID` e `INSTAGRAM_APP_SECRET`, no `.env.local` e na Vercel | Usuário | `npm run check` mostra `ok` nas duas |
| 5.4 | Cadastrar `INSTAGRAM_REDIRECT_URI` em *OAuth redirect URIs* | Usuário | A Meta aceita e lista a URI |
| 5.5 | Publicar o app na Vercel com as variáveis atualizadas | Agente orienta | `npm run check -- --app https://seu-app.vercel.app` mostra "webhook responde ao desafio da Meta" |
| 5.6 | Cadastrar o webhook (callback URL e verify token) e assinar `comments` e `messages` | Usuário | A Meta salva sem erro de verificação. Se der erro, o 5.5 falhou |
| 5.7 | Adicionar a conta do Instagram como **testadora** ou administradora do app e aceitar o convite no Instagram | Usuário | A conta aparece com convite aceito |

**Se a Meta recusar o webhook:** o agente testa por conta própria, sem a Meta:

```bash
curl "https://seu-app.vercel.app/api/webhook?hub.mode=subscribe&hub.verify_token=SEU_TOKEN&hub.challenge=ok123"
```

Deve responder `ok123`. Qualquer outra resposta indica `META_WEBHOOK_VERIFY_TOKEN` diferente entre o `.env.local` e a Vercel, ou publicação desatualizada.

**Dúvida a confirmar:** se o app em modo de desenvolvimento atende contas sem papel no app, ou se isso exige a revisão da Meta. O guia assume uso na sua própria conta.

### 6. Conectar o Instagram

Entre no painel, abra o *Dashboard* e use **Conectar Instagram**. Autorize a conta. O sistema troca o código por um token de 60 dias, guarda no banco e **assina os eventos de comentários e mensagens** sozinho.

**Resultado esperado:** o Dashboard mostra `@sua_conta` e "Conectado".

### 7. Planilha de leads (opcional)

**O agente cria a planilha e o script; o usuário só aprova.** Siga `integrations/google-sheets/README.md`: o agente usa o `clasp` para criar a planilha no Google Drive com o Apps Script ligado a ela, publicar e testar. O usuário ativa a API do Apps Script (um botão), aprova o login e autoriza o script uma vez. É opcional: sem planilha, os leads ficam no banco e no painel.

### 8. Conferir tudo

```bash
npm run check -- --app https://seu-app.vercel.app --meta
```

O comando confere Node, variáveis, API e banco do Supabase, tabelas, extensões e agendamentos, planilha, o login do app, o desafio do webhook, o segredo do agendador e, com `--meta`, o token do Instagram, a validade dele e as assinaturas `comments` e `messages`. **Resultado esperado:** `Tudo certo.`

### 9. Primeiro uso

1. Em *Formulários*, crie um formulário com o link do material.
2. Em *Automações*, crie uma automação com a palavra-chave e o link do formulário (`/f/seu-slug`).
3. Comente a palavra-chave em um post da sua conta, de outra conta de teste.

## Para um agente que instala

Se um agente (como o Claude Code) instalar por você, ele deve seguir este arquivo, nesta ordem, e **parar e pedir ao usuário** nos pontos abaixo. Ele não deve inventar valores nem pular a verificação.

| Passo | O agente faz | O usuário faz |
|---|---|---|
| 1 | `npm install`, `npm run setup` | Guarda a `ADMIN_PASSWORD` |
| 2 | `npm run migrate` | Cria o projeto Supabase e cola as quatro chaves no `.env.local` |
| 3 | Orienta o fork e a importação | Cria a conta Vercel e autoriza o repositório |
| 4 | Prepara o texto de `supabase/cron.sql` com os valores | Cola e roda no SQL Editor |
| 5 | Conduz a tabela de 5.1 a 5.7, valida o webhook com `curl` | Cria o app na Meta, copia ID e chave, cadastra o webhook |
| 6 | — | Conecta o Instagram no painel |
| 7 | Cria a planilha e o Apps Script com o `clasp`, publica, testa e grava `GOOGLE_SHEETS_ENDPOINT` (`integrations/google-sheets/README.md`) | Ativa a API do Apps Script, aprova o login e autoriza o script |
| 8 | `npm run check -- --app <url> --meta` e relata | — |

Regras para o agente:
- **Segredos.** Não imprimir `SUPABASE_SERVICE_ROLE_KEY`, `INSTAGRAM_APP_SECRET`, `ADMIN_PASSWORD` nem `CRON_SECRET` em resumos; confirmar só que estão preenchidos.
- **Nunca** executar o esquema ou o `cron.sql` em um banco que o usuário não tenha indicado.
- **Verificar antes de seguir:** cada passo tem um "resultado esperado". Se não ocorrer, parar e relatar a saída exata.
- O modo demonstração **não é** instalação: serve só para ver as telas.

## Problemas comuns

| Sintoma | Causa provável | O que fazer |
|---|---|---|
| `npm run migrate` não conecta | Conexão direta do Supabase sem IPv6 | Usar o *Session pooler* em `SUPABASE_DB_URL` |
| `supabaseUrl is required` em produção | Variáveis não cadastradas na Vercel, ou publicação anterior às variáveis | Cadastrar e publicar de novo |
| Webhook não valida na Meta | `META_WEBHOOK_VERIFY_TOKEN` diferente nos dois lados | Igualar e publicar de novo |
| Lembretes não saem | `cron.sql` não foi rodado, ou `<APP_URL>` e `<CRON_SECRET>` errados | `npm run check` mostra os agendamentos |
| "Conexão com o Instagram caiu" | Token revogado pela Meta ou expirado | Reconectar pelo Dashboard |
| Login recusa a senha | `ADMIN_PASSWORD` da Vercel diferente do `.env.local` | Igualar e publicar de novo |

## Limites conhecidos

- O segredo do agendador vai na URL (`?secret=`), o que o deixa visível em logs. É dívida conhecida do estudo de caso (`docs/etapas/03-arquitetura.md`).
- O painel usa uma senha única, sem limite de tentativas.
- Não há atualização automática: para receber novas versões, sincronize o seu fork.
