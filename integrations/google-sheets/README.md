# Planilha de leads (opcional)

Copia cada lead para uma planilha do Google, uma linha por pessoa. Sem isso o sistema funciona normalmente: os leads ficam só no banco e aparecem no painel.

O sistema envia o lead duas vezes: quando a pessoa entra pela automação do Instagram (fase "Automação") e quando conclui o formulário (fase "Formulário"). O script atualiza a mesma linha pelo `lead_id`, e campo vazio não apaga o que já estava preenchido.

**Quem faz o quê:** o agente cria a planilha, o script e a publicação. O usuário só aprova o acesso à conta do Google e confirma a autorização do script.

> **Verificação.** A regra de atualização foi testada com uma planilha simulada (`npm run test:sheets`). Os comandos do `clasp` e as telas de autorização do Google **não foram executados** contra uma conta real; as telas mudam, então o roteiro diz o que esperar e o que fazer se não ocorrer.

## Regras para o agente

O código já está pronto e testado em `apps-script/Code.gs`. O agente **envia esse arquivo com o `clasp push`; não o reescreve, não o resume de memória e não o edita**.

- **Antes do passo 4**, o agente mostra ao usuário o que o script faz: recebe um POST, procura o `lead_id` na primeira coluna, atualiza ou cria a linha na aba `Leads`, e só tem a permissão de ler e escrever planilhas. O envio só segue com a confirmação do usuário.
- **Instalar só do repositório oficial** (`marcosvpantoja/comment-to-lead`) **ou de um fork que o usuário revisou.** O script roda com a conta do Google do usuário: um fork alterado poderia executar código arbitrário nela.
- **Versão.** O script informa a versão publicada (`version`, na resposta da URL) e o `npm run check` a mostra. Quem alterar o `Code.gs` deve mudar `VERSION`.

## Instalação pelo agente

Rode da raiz do repositório.

| # | O agente faz | O usuário faz | Resultado esperado |
|---|---|---|---|
| 1 | — | Ativa a **API do Apps Script** em `script.google.com/home/usersettings` (um botão) | A opção aparece como "Ativada" |
| 2 | Roda `npx @google/clasp login` | Escolhe a conta do Google no navegador e **aprova** o acesso | O comando termina com "Authorization successful" |
| 3 | Roda `npx @google/clasp create --type sheets --title "comment-to-lead: leads" --rootDir integrations/google-sheets/apps-script` | — | Cria a planilha no Drive, com o script ligado a ela, e grava `.clasp.json` (ignorado pelo Git) |
| 4 | Roda `npx @google/clasp push --force` | — | Envia `Code.gs` e `appsscript.json` |
| 5 | Roda `npx @google/clasp deploy --description "comment-to-lead v1"` | — | Imprime um *deployment id* (`AKfycb...`) |
| 6 | Monta a URL `https://script.google.com/macros/s/<DEPLOYMENT_ID>/exec` | **Autoriza o script** uma vez: abre a URL no navegador e, se o Google mostrar "Autorização necessária", conclui o consentimento | A URL mostra `{"ok":true,"service":"comment-to-lead",...}` |
| 7 | Confere com `curl -sL "<URL>"` e grava a URL em `GOOGLE_SHEETS_ENDPOINT` no `.env.local` | Cadastra o mesmo valor na Vercel e manda publicar de novo | `npm run check` mostra `ok Apps Script responde` |
| 8 | Envia um lead de teste (abaixo) e confere a linha | Apaga a linha de teste da planilha | A aba `Leads` aparece com cabeçalho e uma linha |

**Lead de teste:**

```bash
curl -sL "<URL>" -H "Content-Type: application/json" \
  -d '{"lead_id":"teste-instalacao","fase":"Formulário","nome":"Teste","origem":"instalacao"}'
```

Deve responder `{"ok":true}`.

**Se algo falhar:**

| Sintoma | Causa provável | O que fazer |
|---|---|---|
| `User has not enabled the Apps Script API` | Passo 1 não feito | O usuário ativa a API e o agente repete o passo 3 |
| `clasp login` bloqueado pelo Google | O Google recusa login em navegador automatizado | A pessoa faz o login no **navegador dela**; o agente só espera |
| `clasp create` falha por "API não ativada" | A API do Apps Script está desligada | A pessoa a ativa em script.google.com/home/usersettings; depois repetir |
| O primeiro deploy sai inútil, sem `webapp` | `clasp create` **sobrescreve** o `appsscript.json` (remove `webapp` e escopos) | Antes do `push`, rodar `git checkout integrations/google-sheets/apps-script/appsscript.json` |
| `curl -X POST` devolve HTML | O Apps Script responde com redirecionamento | Usar `curl -sL -d '...'` (sem `-X POST`), que segue o redirecionamento como POST |
| `clasp create` falha por permissão | `login` feito com outra conta | `npx @google/clasp logout` e repetir o passo 2 |
| A URL pede login do Google | Publicação sem acesso "Qualquer pessoa" | Conferir `webapp.access` em `appsscript.json` e repetir `push` e `deploy` |
| A URL responde HTML de erro | Falta autorizar o script | Repetir o passo 6 |
| Mudou o `Code.gs` e nada mudou | A URL aponta para a versão antiga | `clasp push --force` e `clasp deploy --deploymentId <id>` para atualizar a mesma URL |

**Alternativa manual**, se o `clasp` não puder ser usado: crie uma planilha, abra *Extensões > Apps Script*, cole `apps-script/Code.gs`, e use *Implantar > Nova implantação > App da Web* com *Executar como: Eu* e *Quem tem acesso: Qualquer pessoa*. Copie a URL que termina em `/exec`.

## Colunas

`lead_id`, `Data`, `Fase`, `Nome`, `Empresa`, `Faturamento`, `E-mail`, `IA`, `WhatsApp`, `Instagram`, `Agendamento`, `Origem`. A aba `Leads` e o cabeçalho são criados no primeiro lead.

## Cuidados

- **A URL é a única proteção.** "Qualquer pessoa" significa que quem souber a URL pode gravar na planilha. Não a divulgue. Se vazar, crie uma nova implantação e troque o `GOOGLE_SHEETS_ENDPOINT`.
- **A planilha guarda dado pessoal** (nome, e-mail, WhatsApp). Não a compartilhe além de quem trabalha com os leads.
- **O agente nunca deve** publicar a URL em chat, commit ou log. Ela é um segredo.
- O `clasp login` guarda uma credencial na máquina (`~/.clasprc.json`). O usuário pode revogar o acesso em `myaccount.google.com/permissions`.

## Testar a regra de atualização

```bash
npm run test:sheets
```

Simula a planilha e confere: um lead novo cria linha, o mesmo lead atualiza a mesma linha, campo vazio não apaga valor, e `lead_id` é obrigatório. **Não testa o Apps Script dentro do Google.**
