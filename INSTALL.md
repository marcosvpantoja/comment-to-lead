# Instalação

Cada pessoa instala a própria cópia: o código vem do GitHub, o banco é um projeto Supabase seu e o app é publicado na sua conta da Vercel. **Você não precisa de conta no GitHub** para instalar. Nada passa por um servidor de terceiros.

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

## Instalação assistida por agente (recomendada)

Quem instala é o agente. A pessoa **não copia chaves, não cria projetos e não cola valores**: o agente cria cada recurso, lê as chaves e grava no `.env.local` e na Vercel por conta própria. A pessoa só faz o que ninguém mais pode fazer: entrar nas contas, passar por segundo fator ou captcha, aprovar permissões e decidir.

> **Verificação.** Este roteiro foi revisado depois de uma instalação real, de ponta a ponta (código, Supabase, Vercel, agendador, webhook, planilha e Instagram conectado, com `npm run check` em `Tudo certo.`). As correções dessa instalação estão incorporadas abaixo. Os nomes de menu da Meta e do Google mudam: confira na tela e, onde algo falhar, pare e relate a saída exata.

### Regras

1. **Descobrir as ferramentas antes de pedir qualquer coisa.** Rodar `node -v`, `git --version`, `command -v agent-browser supabase vercel gh clasp`, e listar as ferramentas MCP conectadas (Supabase, Vercel, Google Sheets, GitHub). Usar o que existir.
2. **Ordem de preferência por plataforma:** (1) API ou ferramenta MCP; (2) linha de comando oficial; (3) navegador automatizado (`agent-browser` ou equivalente); (4) pedir à pessoa. Só descer um degrau quando o anterior não existir ou falhar.
3. **Segredos nunca passam pelo chat.** O agente lê as chaves na origem e as grava em `.env.local` e na Vercel. Em resumos, diz só "preenchida". Nunca pede à pessoa que cole uma chave.
4. **Só no que é novo.** Criar projeto, app e planilha novos. Nunca aplicar o esquema ou o `cron.sql` em um banco que a pessoa não indicou, e **nunca no banco de um sistema anterior**: o esquema altera tabelas.
5. **Nada de contas existentes sem aviso.** Antes de criar um projeto, listar os existentes e confirmar com a pessoa o nome do novo.
6. **Nunca criar repositório, fork ou conta no GitHub** (nem em nome da pessoa), a menos que ela peça. A publicação sai da pasta local ou, se a pessoa já for dona do repositório, do repositório que já existe.
7. **Parar e relatar** quando um passo falhar ou o resultado esperado não ocorrer. Não improvisar.
8. **Segredos também não vão para a saída dos comandos.** Filtros mal escritos (`grep`, `jq`, `cat`) já imprimiram a chave secreta do app da Meta na sessão. Ao ler uma chave, grave-a direto no destino (`.env.local`, `vercel env add` com a entrada padrão) sem exibi-la, e não deixe rascunhos com segredos em arquivos soltos. Se uma chave aparecer na tela, avise a pessoa e redefina-a.
9. **Nunca reaproveitar o app, o projeto ou o webhook de um sistema anterior**, nem trocar o webhook ou a URI de redirecionamento que ele usa. Isso desliga o sistema que a pessoa já tem. Se o único app da Meta disponível for o antigo, **pare e pergunte**.
10. **Ler o endereço real, não supor.** Nomes de projeto não garantem o domínio: `*.vercel.app` curtos já estão tomados e a Vercel acrescenta um sufixo. Leia o domínio de produção do projeto (`vercel project inspect` ou o MCP) antes de montar `INSTAGRAM_REDIRECT_URI`, o `cron.sql` e o webhook.
11. **Combine o nome do projeto antes de criar** e use exatamente o combinado, no Supabase e na Vercel.

### Como publicar

**Sem GitHub.** O agente publica a pasta baixada com `vercel link` e `vercel deploy --prod` (ou pelo MCP da Vercel) e cadastra as variáveis com `vercel env add` (ou pelo MCP). Ele **não pergunta** sobre GitHub e **não cria** repositório nem fork.

Para atualizar depois: `git pull` e `vercel deploy --prod`.

**A Vercel pode bloquear o deploy pelo autor do commit.** Se o e-mail do último commit for um `noreply` de alguém que não é a conta da Vercel, a publicação sai como `BLOCKED`. Contornos: conectar o GitHub da pessoa à Vercel (*Settings > Authentication*), ou publicar de uma cópia sem a pasta `.git`.

**`vercel link` grava `VERCEL_OIDC_TOKEN` no `.env.local`.** Não cadastre essa variável na Vercel ao copiar as demais.

**Cadastro de variáveis sem expor segredo.** O MCP da Vercel não lê arquivos locais, então use a linha de comando com entrada padrão: `printf '%s' "$VALOR" | vercel env add NOME production`. Isso exige que a pessoa já tenha entrado na CLI. **Antes**, cheque a sessão com limite de tempo (`timeout 15 vercel whoami`): a CLI fica parada esperando login, sem avisar.

**Se a pessoa já é dona do repositório** (o `git remote get-url origin` aponta para a conta dela, como no caso do autor do projeto), o agente **usa esse repositório existente**: liga a Vercel a ele, e cada `git push` republica sozinho. Nunca cria outro repositório nem fork. Ele confirma com a pessoa qual dos dois caminhos prefere: ligar a Vercel ao repositório existente, ou publicar da pasta local.

*Quem não é dono e quiser atualização automática pode, por conta própria, fazer um fork. Isso é decisão da pessoa; o agente só ajuda se ela pedir.*

### O que a pessoa faz (e só isso)

| Quando | O que a pessoa faz |
|---|---|
| O navegador abre uma conta | Entra com login, senha e segundo fator. O agente espera e continua |
| Um captcha ou verificação aparece | Resolve |
| O Google, a Vercel ou a Meta pedem permissão | Lê e aprova |
| O agente pergunta uma decisão (nome do projeto, região, qual conta) | Responde |

### Roteiro do agente

| # | O agente faz | Por qual caminho | Resultado esperado |
|---|---|---|---|
| 1 | Clona o repositório, roda `npm install` e `npm run setup` | Linha de comando | `.env.local` criado, segredos gerados |
| 2 | **Supabase:** lista as organizações e os projetos, confirma o nome com a pessoa, cria o projeto (plano gratuito, senha do banco gerada por ele), espera ficar ativo, lê a URL e a chave service role e grava no `.env.local` | API do Supabase ou MCP; navegador se não houver | `npm run check` mostra `ok` em "Supabase (API)" |
| 3 | **Banco:** obtém a string de conexão (preferindo o *Session pooler* se não houver IPv6), grava `SUPABASE_DB_URL`, roda `npm run migrate` | API para a string; linha de comando para o esquema | `Schema aplicado com sucesso.` |
| 4 | **Vercel:** cria o projeto a partir da pasta local, cadastra todas as variáveis do `.env.local` (menos `VERCEL_OIDC_TOKEN`) e publica. Lê o **domínio real** do projeto | MCP ou CLI da Vercel; navegador se não houver | `/login` abre no endereço publicado |
| 5 | Grava `INSTAGRAM_REDIRECT_URI`, `CAPTURE_SITE_URL` e `CONTACT_EMAIL` com o endereço publicado, atualiza a Vercel e publica de novo | Mesmo caminho do passo 4 | Variáveis presentes no app |
| 6 | **Agendador:** monta o `supabase/cron.sql` com o endereço e o `CRON_SECRET` e roda no banco | SQL pela API do Supabase ou `psql` | Dois agendamentos criados (`npm run check` confere) |
| 7 | **Meta:** ver a seção abaixo | Navegador, com a pessoa acompanhando | Webhook validado e Instagram conectado |
| 8 | **Planilha (opcional):** `integrations/google-sheets/README.md` | `clasp` | `GOOGLE_SHEETS_ENDPOINT` gravado |
| 9 | Roda `npm run check -- --app <endereço> --meta` e relata | Linha de comando | `Tudo certo.` |

**Pronto significa:** o endereço publicado abre o login, os agendamentos estão ativos, o Instagram aparece como conectado e o `npm run check` termina com `Tudo certo.`. O app fica rodando na Vercel; **não é preciso deixar nada aberto na máquina**.

### Meta: cuidado específico

A Meta pode tratar acesso automatizado ao console como atividade suspeita, e uma restrição na conta é difícil de reverter. Por isso:

- **Pare antes de criar app novo se a pessoa tiver um portfólio empresarial.** Um app novo só oferece o "login unificado", que exige portfólio, e o "Login do Facebook" é obsoleto e pede permissões que o código não usa. O produto **Login do Instagram** só aparece em apps antigos. Se ao conectar a Meta responder "Sua conta está restrita agora", **pare e relate**: não tente de novo nem por outro caminho.
- **Pergunte antes** se a pessoa prefere que o agente conduza o console da Meta por navegador, **visível e em ritmo humano** (sem ações em rajada), ou que ela mesma o faça seguindo a tabela 5.1 a 5.7 mais abaixo. Respeite a escolha.
- **Nunca** automatizar a criação de contas ou a verificação de identidade na Meta.
- Se a Meta pedir verificação adicional, **parar** e entregar à pessoa.
- **Termos da Plataforma:** o botão "Criar aplicativo" aceita os Termos em nome da pessoa. Peça que ela o clique.
- **Chave secreta:** no app do Instagram, "Mostrar" vira "Redefinir" e gera uma chave nova. Se ela foi redefinida, grave a nova no `.env.local` e na Vercel e publique de novo.
- **Login e conexão do Instagram:** o agente pode levar o navegador até a tela de consentimento; a pessoa só digita a senha e aprova.

### Quando o agente não tem navegador nem MCP

Cai para o passo a passo manual, abaixo, mas **sem pedir que a pessoa copie chaves no chat**: ela as grava direto no `.env.local`, e o agente confere com `npm run check`.

## Para experimentar sem configurar nada

```bash
git clone https://github.com/marcosvpantoja/comment-to-lead.git
cd comment-to-lead
npm install
npm run setup
npm run dev
```

Abra `http://localhost:3000` e entre com a `ADMIN_PASSWORD` que o `npm run setup` imprimiu. Sem banco configurado, o sistema entra em **modo demonstração**: dados fictícios em memória, que somem ao reiniciar. Esse modo só liga fora de produção e quando `NEXT_PUBLIC_SUPABASE_URL` está vazia.

## Passo a passo manual (referência)

O que o agente executa na instalação assistida, para quem prefere fazer à mão ou para quando não há navegador nem MCP.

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

1. Publique o código: na pasta baixada, rode `npx vercel link` e `npx vercel deploy --prod`. (Quem preferir atualização automática pode fazer um fork e importá-lo na Vercel.)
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

**Dúvida a confirmar:** se o app em modo de desenvolvimento atende contas sem papel no app, ou se isso exige a revisão da Meta. **Ainda não foi testado**: o guia assume uso na sua própria conta, com a conta como testadora ou administradora.

### 6. Conectar o Instagram

Entre no painel, abra o *Dashboard* e use **Conectar Instagram**. Autorize a conta. O sistema troca o código por um token de 60 dias, guarda no banco e **assina os eventos de comentários e mensagens** sozinho.

**Resultado esperado:** o Dashboard mostra `@sua_conta` e "Conectado".

### 7. Planilha de leads (opcional)

**O agente cria a planilha e o script; o usuário só aprova.** Siga `integrations/google-sheets/README.md`: o agente usa o `clasp` para criar a planilha no Google Drive com o Apps Script ligado a ela, publicar e testar. O usuário ativa a API do Apps Script (um botão), aprova o login e autoriza o script uma vez. É opcional: sem planilha, os leads ficam no banco e no painel.

### 7b. Trello (opcional)

Um cartão por lead no quadro do pipeline: nasce quando a pessoa comenta (só com o @ do Instagram) e o **mesmo cartão** é atualizado, com nome, empresa, faturamento, e-mail, IA e WhatsApp, quando ela conclui o formulário. Sem duplicados; o vínculo fica em `contacts.trello_card_id`.

1. Em `trello.com/power-ups/admin`, crie um aplicativo (sem Power-Up) e, na aba de autenticação, gere a **chave de API**. Gere também um **token** de leitura e escrita pelo link de autorização.
2. Grave `TRELLO_API_KEY` e `TRELLO_TOKEN` no `.env.local` (o agente lê da tela e grava sem mostrar). Nunca no chat.
3. Rode `npm run trello:check`: confere a chave, lista as listas do quadro (`TRELLO_BOARD_SHORTLINK` muda o quadro) e grava `TRELLO_BOARD_ID` e `TRELLO_LIST_ID` (lista "Perfil Selecionado"; `TRELLO_LIST_NAME` muda).
4. Rode `npm run migrate` (cria a coluna), cadastre as quatro variáveis `TRELLO_*` na Vercel e publique de novo.

Sem as variáveis, a integração fica desligada e o resto funciona normalmente.

### 8. Conferir tudo

```bash
npm run check -- --app https://seu-app.vercel.app --meta
```

O comando confere Node, variáveis, API e banco do Supabase, tabelas, extensões e agendamentos, planilha, o login do app, o desafio do webhook, o segredo do agendador e, com `--meta`, o token do Instagram, a validade dele e as assinaturas `comments` e `messages`. **Resultado esperado:** `Tudo certo.`

### 9. Primeiro uso

1. Em *Formulários*, crie um formulário com o link do material.
2. Em *Automações*, crie uma automação com a palavra-chave e o link do formulário (`/f/seu-slug`).
3. Comente a palavra-chave em um post da sua conta, de outra conta de teste.

## Problemas comuns

| Sintoma | Causa provável | O que fazer |
|---|---|---|
| `npm run migrate` não conecta | Conexão direta do Supabase sem IPv6 | Usar o *Session pooler* em `SUPABASE_DB_URL` |
| `supabaseUrl is required` em produção | Variáveis não cadastradas na Vercel, ou publicação anterior às variáveis | Cadastrar e publicar de novo |
| Webhook não valida na Meta | `META_WEBHOOK_VERIFY_TOKEN` diferente nos dois lados | Igualar e publicar de novo |
| Deploy `BLOCKED` na Vercel | E-mail `noreply` do autor do commit | Conectar o GitHub à Vercel ou publicar de uma cópia sem `.git` |
| Lembretes não saem | `cron.sql` não foi rodado, ou `<APP_URL>` e `<CRON_SECRET>` errados | `npm run check` mostra os agendamentos |
| "Conexão com o Instagram caiu" | Token revogado pela Meta ou expirado | Reconectar pelo Dashboard |
| Login recusa a senha | `ADMIN_PASSWORD` da Vercel diferente do `.env.local` | Igualar e publicar de novo |

## Resto de instalação para limpar

Ao terminar, o agente remove ou ignora: `supabase/.temp/`, rascunhos com senha do banco ou URL do script, deploys antigos do Apps Script, a linha de teste na planilha e a aba vazia `Página1`. `.vercel/` e `.clasp.json` já são ignorados pelo Git.

## Limites conhecidos

- O segredo do agendador vai na URL (`?secret=`), o que o deixa visível em logs. É dívida conhecida do estudo de caso (`docs/etapas/03-arquitetura.md`).
- O painel usa uma senha única, sem limite de tentativas.
- Não há atualização automática: `git pull` e `vercel deploy --prod`.
