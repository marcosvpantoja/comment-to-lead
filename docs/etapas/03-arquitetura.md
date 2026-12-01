# Etapa 3: arquitetura da entrega 1

Decisões tomadas em 28/11/2026, depois de ler o código do webhook, da fila e do cron. O desenho parte do sistema atual (Next.js na Vercel, Supabase com `pg_cron` e `pg_net`, webhooks da Meta) e acrescenta o necessário para medir e recuperar abandono.

## O que o código já faz

A leitura do código corrigiu premissas do primeiro desenho.

| Achado | Consequência |
|---|---|
| A resposta privada ao comentário leva um botão de confirmação. O toque da pessoa abre a janela de 24 horas e grava `last_user_reply_at` | Há janela aberta antes do link, contada a partir do toque |
| No toque, o sistema agenda o link e os lembretes em horários acumulados (por exemplo 1h e 2h), definidos por automação | A "mensagem inicial mais três follow-ups" são o link e os lembretes. A recuperação não precisa de mecanismo novo |
| A fila envia o lembrete sem saber se a pessoa já concluiu ou sequer abriu o formulário | Quem já preencheu recebe lembrete. É o primeiro ponto a corrigir |
| `last_user_reply_at` é gravado, mas nenhum código o lê | Nada impede enviar fora da janela de 24 horas |
| Já existe teto de 200 envios por hora, com cerca de 2 envios por segundo | A proteção de volume existe. Falta a de janela e a de estado |
| O cron lê o segredo da querystring | Confirma a fraqueza já listada |

## Escopo da entrega 1 (revisto)

A estratégia original era medir antes de corrigir: abandono por pergunta e painel. A necessidade comercial relatada ampliou o escopo. A entrega 1 passa a ter três partes:

1. Registro do progresso de cada visita ao formulário (sessões).
2. Lembretes existentes que consultam a sessão antes de sair.
3. Painel com métricas e lista de abandonos.

A tensão com "medir antes de corrigir" fica registrada: a recuperação passa a agir antes de existir linha de base. A medição separa quem concluiu antes e depois de cada lembrete, para que o efeito possa ser avaliado depois.

## Decisões

| # | Decisão | Alternativas descartadas | Motivo |
|---|---|---|---|
| 1 | Identificar quem abandona pelo identificador do Instagram que já vai no link (`?ref`) | Pedir contato no início do chat; os dois em camadas | O link só sai pela automação, então o contato já é conhecido. Não pede dado novo e não pesa na taxa de conclusão |
| 2 | Tabela de **sessões** ligada ao contato: última pergunta respondida, respostas parciais, última atividade e estado (em andamento, concluído, recuperado) | Lead parcial na tabela de leads; eventos sem tabela de sessão | A tabela de leads continua só com quem concluiu, o que protege a planilha, o CRM e a taxa de conclusão. Os lembretes leem direto das sessões |
| 3 | **Tornar os lembretes atuais condicionais**: consultam a sessão antes de sair e pulam se a pessoa concluiu | Criar reenvios novos e desligar os lembretes; manter os dois mecanismos | Não há mecanismo novo, o teto de três lembretes depois do link se mantém e o código muda pouco. Limite: o horário continua contado do toque no botão, não do abandono |
| 4 | **Verificar a janela de 24 horas no envio** e adiantar o lembrete que cairia fora dela | Intervalo fixo; tentar enviar e deixar a Meta recusar | A janela conta da última mensagem da pessoa para a conta, não do abandono. Hoje nada a verifica |
| 5 | Manter a **fila e o cron atuais**, mudando o segredo da querystring para o cabeçalho | Fila externa; manter o segredo na URL | A fila já tem trava, limite por hora e registro de falhas. Corrige uma fraqueza conhecida sem trocar de agendador |
| 6 | Painel com métricas e **lista de abandonos** (@, pergunta em que parou, tempo e motivo de o lembrete não ter saído) | Só contagem; enviar abandono ao CRM | A lista é o plano B manual para quem escapa da automação e mede quantos escapam |
| 7 | Sem palavra de saída (PARAR) | Palavra de saída; qualquer resposta cancela | O volume por pessoa é baixo (o link e até três lembretes). **Risco aceito**, ver abaixo |
| 8 | **Retomar da última pergunta respondida**, com as respostas parciais guardadas na sessão | Recomeçar do início; retomar só se passou pouco tempo | Faz o lembrete levar a pessoa de volta ao ponto do abandono. Custo: guarda respostas parciais, o que pesa na LGPD |
| 9 | **Apagar respostas parciais após 7 dias**, mantendo só o registro anônimo de abandono por pergunta | 30 dias; sem prazo definido | Cobre os lembretes (até 24 horas) e dá alguns dias à abordagem manual. Limite reconhecido: o time tem 7 dias, não 30, para recuperar quem escapou da automação |
| 10 | **Lembrete só vale após 15 minutos sem atividade na sessão**; se a pessoa ainda está ativa, é pulado e reavaliado depois | 5 minutos; 1 hora | Poucas perguntas levam poucos minutos, e 15 parados indicam saída da tela. 5 minutos arriscaria interromper quem pensa numa resposta; 1 hora perderia o momento de interesse e a janela |

## Diagrama

```mermaid
flowchart LR
  P[Pessoa no Instagram] -->|comenta a palavra-chave| W[Webhook da Meta]
  W -->|resposta privada com botão| P
  P -->|toca no botão: abre a janela de 24h| W
  W -->|agenda link e lembretes| Q[(Fila)]
  C[Cron] -->|segredo no cabeçalho| D[Envio da fila]
  Q --> D
  D -->|consulta estado e janela| S[(Sessões)]
  D -->|DM com link ?ref| P
  P -->|abre o formulário| F[Formulário na webview]
  F -->|cada resposta| S
  F -->|conclui| L[(Leads)]
  L --> G[Planilha e CRM]
  S --> N[Painel: métricas e lista de abandonos]
```

## Fluxo de dados

1. A pessoa comenta e recebe a resposta privada com o botão de confirmação.
2. O toque no botão abre a janela de 24 horas. O sistema agenda o link e os lembretes na fila.
3. O link `/f/[slug]?ref=<contato>` leva ao formulário. Ao abri-lo, cria-se uma sessão ligada ao contato.
4. Cada resposta atualiza a última pergunta, as respostas parciais e a última atividade.
5. Ao concluir, o lead é gravado como hoje (planilha e CRM) e a sessão passa a "concluído". Se a conclusão veio depois de um lembrete, passa a "recuperado" e registra qual.
6. Antes de enviar cada lembrete, o envio consulta a sessão e a janela. Se a pessoa concluiu, o lembrete é pulado. Se a janela fecharia antes do horário, o lembrete é adiantado. Se mesmo assim não puder sair, o motivo é registrado e o caso aparece na lista do painel.
7. Após 7 dias, uma rotina agendada apaga as respostas parciais.

## Riscos e limites

| Risco | Efeito | Tratamento |
|---|---|---|
| Janela de 24 horas da Meta | Mensagem fora da janela é barrada ou prejudica a conta | Verificar no envio; adiantar; o que não couber vai para a lista manual |
| Lembrete adiantado cai em qualquer horário | Mensagem de madrugada incomoda | Registrado; a medição mostra se a conclusão cai nesses casos |
| Horário contado do toque, não do abandono | O lembrete pode chegar com a pessoa ainda preenchendo o formulário | Decisão 10: pular o lembrete se houve atividade nos últimos 15 minutos |
| Sem recusa explícita | A pessoa só pode bloquear ou denunciar, o que pesa na reputação da conta, e a LGPD prevê direito de oposição | **Aceito pelo dono do produto**; reconsiderar se aparecerem reclamações |
| Visitas sem `?ref` | Sem contato conhecido, não há recuperação | Contam só na métrica de abandono, sem lembrete |
| Respostas parciais guardadas | Dados pessoais de quem não concluiu | Decisão 9: apagar após 7 dias, mantendo só o registro anônimo |

## Dívida técnica com prazo

Fraquezas conhecidas e visíveis no código público. A correção do segredo do cron (decisão 5) e o limite de tentativas no login (história 4) entram na entrega 1, porque a lista de abandonos passa a expor respostas parciais atrás de uma senha única. Fica para a entrega 2:

- Envio do formulário sem validação, limite ou deduplicação no servidor.
- Troca da senha única por contas individuais e autenticação em dois fatores.

## Pontos em aberto

- Confirmar na configuração das automações que o link é a mensagem inicial e que há no máximo três lembretes. Ver `05-design-conversacional.md`.
- Como o apagamento após 7 dias será verificado.
- Janela por outras interações: uma resposta da pessoa reabre as 24 horas, e o cálculo de adiantamento precisa usar sempre a última.
