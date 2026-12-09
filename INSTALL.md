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
| Google Apps Script | Copiar leads para uma planilha | Opcional |

## Para experimentar sem configurar nada

```bash
git clone https://github.com/marcosvpantoja/comment-to-lead.git
cd comment-to-lead
npm install
npm run dev
```

Abra `http://localhost:3000`. Sem banco configurado, o sistema entra em **modo demonstração**: dados fictícios em memória, que somem ao reiniciar. Entre com a senha que o `npm run setup` mostrar, ou, sem `.env.local`, a página de login não terá senha válida: rode antes `npm run setup`. O modo demonstração **só liga fora de produção** e quando `NEXT_PUBLIC_SUPABASE_URL` está vazia.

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

1. Crie um projeto novo no Supabase. Anote a senha do banco.
2. Em *Project Settings > API*, copie para o `.env.local`: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` e `SUPABASE_SERVICE_ROLE_KEY`.
3. Em *Project Settings > Database > Connection string*, copie a URI para `SUPABASE_DB_URL` (troque `[YOUR-PASSWORD]` pela senha do banco).
4. Aplique o esquema:

```bash
npm run migrate
```

**Resultado esperado:** `Schema aplicado com sucesso.` Dá para rodar de novo sem perder dados (o esquema usa `if not exists`).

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

### 5. Criar o app na Meta

> Os nomes dos menus mudam com frequência. O que importa são os valores.

1. Em Meta for Developers, crie um app do tipo **Business** e adicione o produto **Instagram** com *login do Instagram* (Instagram API with Instagram Login).
2. Copie o **ID do app do Instagram** e a **chave secreta** para `INSTAGRAM_APP_ID` e `INSTAGRAM_APP_SECRET`. Atenção: o ID do app do Instagram é diferente do ID do app da Meta.
3. Em *OAuth redirect URIs*, cadastre `INSTAGRAM_REDIRECT_URI`.
4. Em *Webhooks*: URL de callback `https://seu-app.vercel.app/api/webhook`, token de verificação igual ao `META_WEBHOOK_VERIFY_TOKEN`. Assine os campos `comments` e `messages`.
5. Permissões usadas pelo sistema: `instagram_business_basic`, `instagram_business_manage_messages` e `instagram_business_manage_comments`.
6. Adicione sua conta do Instagram como **testadora** ou administradora do app.

**Dúvida a confirmar:** se o app em modo de desenvolvimento atende contas que não tenham papel no app, ou se isso exige a revisão da Meta. O guia assume uso na sua própria conta.

Atualize as variáveis na Vercel e publique de novo.

### 6. Conectar o Instagram

Entre no painel, abra o *Dashboard* e use **Conectar Instagram**. Autorize a conta.

**Resultado esperado:** o Dashboard mostra `@sua_conta` e "Conectado".

### 7. Conferir tudo

```bash
npm run check -- --app https://seu-app.vercel.app
```

O comando confere Node, variáveis, banco, tabelas, extensões, agendamentos, conexão do Instagram, o login do app, o desafio do webhook e o segredo do agendador. **Resultado esperado:** `Tudo certo.`

### 8. Primeiro uso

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
| 5 | Lista os valores a cadastrar | Cria o app na Meta, copia ID e chave |
| 6 | — | Conecta o Instagram no painel |
| 7 | `npm run check -- --app <url>` e relata | — |

Regras para o agente:
- **Segredos.** Não imprimir `SUPABASE_SERVICE_ROLE_KEY`, `INSTAGRAM_APP_SECRET`, `ADMIN_PASSWORD` nem `CRON_SECRET` em resumos; confirmar só que estão preenchidos.
- **Nunca** executar o esquema ou o `cron.sql` em um banco que o usuário não tenha indicado.
- **Verificar antes de seguir:** cada passo tem um "resultado esperado". Se não ocorrer, parar e relatar a saída exata.
- O modo demonstração **não é** instalação: serve só para ver as telas.

## Problemas comuns

| Sintoma | Causa provável | O que fazer |
|---|---|---|
| `supabaseUrl is required` em produção | Variáveis não cadastradas na Vercel, ou publicação anterior às variáveis | Cadastrar e publicar de novo |
| Webhook não valida na Meta | `META_WEBHOOK_VERIFY_TOKEN` diferente nos dois lados | Igualar e publicar de novo |
| Lembretes não saem | `cron.sql` não foi rodado, ou `<APP_URL>` e `<CRON_SECRET>` errados | `npm run check` mostra os agendamentos |
| "Conexão com o Instagram caiu" | Token revogado pela Meta ou expirado | Reconectar pelo Dashboard |
| Login recusa a senha | `ADMIN_PASSWORD` da Vercel diferente do `.env.local` | Igualar e publicar de novo |

## Limites conhecidos

- O segredo do agendador vai na URL (`?secret=`), o que o deixa visível em logs. É dívida conhecida do estudo de caso (`docs/etapas/03-arquitetura.md`).
- O painel usa uma senha única, sem limite de tentativas.
- Não há atualização automática: para receber novas versões, sincronize o seu fork.
