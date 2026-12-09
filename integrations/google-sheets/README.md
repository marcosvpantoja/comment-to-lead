# Planilha de leads (opcional)

Copia cada lead para uma planilha do Google, uma linha por pessoa. Sem isso o sistema funciona normalmente: os leads ficam só no banco e aparecem no painel.

O sistema envia o lead duas vezes: quando a pessoa entra pela automação do Instagram (fase "Automação") e quando conclui o formulário (fase "Formulário"). O script atualiza a mesma linha pelo `lead_id`, e campo vazio não apaga o que já estava preenchido.

## Instalar

1. Crie uma planilha nova no Google Sheets.
2. Abra *Extensões > Apps Script*.
3. Apague o conteúdo e cole o arquivo `Code.gs` desta pasta. Salve.
4. Clique em *Implantar > Nova implantação*, tipo **App da Web**:
   - *Executar como*: **Eu**.
   - *Quem tem acesso*: **Qualquer pessoa**.
5. Autorize quando o Google pedir e copie a URL que termina em `/exec`.
6. Cole a URL em `GOOGLE_SHEETS_ENDPOINT`, no `.env.local` e na Vercel, e publique de novo.
7. Abra a URL no navegador: deve aparecer `{"ok":true,"service":"comment-to-lead",...}`.

A aba `Leads` e o cabeçalho são criados no primeiro lead.

## Colunas

`lead_id`, `Data`, `Fase`, `Nome`, `Empresa`, `Faturamento`, `E-mail`, `IA`, `WhatsApp`, `Instagram`, `Agendamento`, `Origem`.

## Cuidados

- **A URL é a única proteção.** "Qualquer pessoa" significa que quem souber a URL pode gravar na planilha. Não a divulgue. Se vazar, crie uma nova implantação e troque o `GOOGLE_SHEETS_ENDPOINT`.
- **A planilha guarda dado pessoal** (nome, e-mail, WhatsApp). Não a compartilhe além de quem trabalha com os leads.
- **Depois de editar o `Code.gs`**, é preciso *Implantar > Gerenciar implantações > Editar > Nova versão*, senão a URL continua com o código antigo.

## Testar a regra de atualização

```bash
node integrations/google-sheets/test.mjs
```

Simula a planilha e confere: um lead novo cria linha, o mesmo lead atualiza a mesma linha, campo vazio não apaga valor, e `lead_id` é obrigatório. **Não testa o Apps Script dentro do Google.**
