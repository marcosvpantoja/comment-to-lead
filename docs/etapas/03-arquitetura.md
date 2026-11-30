# Etapa 3: arquitetura da entrega 1

Decisões tomadas em 28/11/2026. O desenho parte do sistema atual (Next.js na Vercel, Supabase com `pg_cron` e `pg_net`, webhooks da Meta) e acrescenta o necessário para medir e recuperar abandono.

## Escopo da entrega 1 (revisto)

A estratégia original era medir antes de corrigir: abandono por pergunta e painel. A necessidade comercial relatada ampliou o escopo: quem abandona precisa ser identificado e recuperado. A entrega 1 passa a ter três partes:

1. Registro do progresso de cada visita ao formulário.
2. Reenvio automático da DM com o link.
3. Painel com métricas e lista de abandonos.

A tensão com "medir antes de corrigir" fica registrada: a recuperação passa a agir antes de existir linha de base. A medição separa quem concluiu antes e depois de cada reenvio, para que o efeito possa ser avaliado depois.

## Decisões

| # | Decisão | Alternativas descartadas | Motivo |
|---|---|---|---|
| 1 | Identificar quem abandona pelo identificador do Instagram que já vai no link (`?ref`) | Pedir contato no início do chat; os dois em camadas | O link só sai pela automação, então o contato já é conhecido. Não pede dado novo e não pesa na taxa de conclusão |
| 2 | Tabela de **sessões** ligada ao contato: última pergunta respondida, última atividade e estado (em andamento, concluído, recuperado) | Lead parcial na tabela de leads; eventos sem tabela de sessão | A tabela de leads continua só com quem concluiu, o que protege a planilha, o CRM e a taxa de conclusão. A fila de reenvio lê direto das sessões |
| 3 | Reenvio automático da DM, no máximo dois, **dentro do limite de três follow-ups** que o sistema já tem | Reenvio manual; até cinco follow-ups; substituir follow-ups | Mantém o teto por pessoa em uma mensagem inicial mais três, sem aumentar o volume nem o risco à conta |
| 4 | Primeiro reenvio uma hora após a última atividade; segundo **adiantado para caber na janela de 24 horas** da Meta | Intervalo fixo de 20 horas; tentar enviar e deixar a Meta recusar | A janela conta da última mensagem da pessoa para a conta, não do abandono. Se não houver janela aberta, o reenvio é pulado |
| 5 | Fila de reenvios no banco; o cron só dispara a função, com o **segredo no cabeçalho** | Manter o cron atual; fila externa | Reaproveita a fila existente, deixa registro de cada tentativa e corrige a fraqueza do segredo na querystring |
| 6 | Painel com métricas e **lista de abandonos** (@, pergunta em que parou, tempo e motivo de não ter sido reenviado) | Só contagem; enviar abandono ao CRM | A lista é o plano B manual para quem escapa da automação e mede quantos escapam |
| 7 | Sem palavra de saída (PARAR) | Palavra de saída; qualquer resposta cancela | O volume por pessoa é baixo (mensagem inicial mais três). **Risco aceito**, ver abaixo |
| 8 | **Retomar da última pergunta respondida**, com as respostas parciais guardadas na sessão | Recomeçar do início; retomar só se passou pouco tempo | É o que faz o reenvio levar a pessoa de volta ao ponto do abandono. Custo: guarda respostas parciais, o que pesa na LGPD |
| 9 | **Apagar respostas parciais após 7 dias**, mantendo só o registro anônimo de abandono por pergunta | 30 dias; sem prazo definido | Cobre os reenvios (até 24 horas) e dá alguns dias à abordagem manual. Reduz a exposição de dado pessoal. Limite reconhecido: o time tem 7 dias, não 30, para recuperar quem escapou da automação |

## Fluxo de dados

1. A automação envia a DM com o link `/f/[slug]?ref=<contato>`.
2. Ao abrir o formulário, cria-se uma sessão ligada ao contato.
3. Cada resposta atualiza a última pergunta e a última atividade da sessão.
4. Ao concluir, o lead é gravado como hoje (planilha e CRM) e a sessão passa a "concluído". Se vinha de reenvio, passa a "recuperado" e registra qual reenvio.
5. Sem atividade por uma hora, a sessão entra na fila de reenvio.
6. O cron chama a função de envio, que só envia se a janela de 24 horas estiver aberta e se o teto de follow-ups não foi atingido. Caso contrário, registra o motivo.

## Riscos e limites

| Risco | Efeito | Tratamento |
|---|---|---|
| Janela de 24 horas da Meta | Reenvio fora da janela é barrado ou prejudica a conta | Enviar só com janela aberta; abandono fora da janela vai para a lista manual |
| Reenvio adiantado cai em qualquer horário | Mensagem de madrugada incomoda | Registrado; a medição mostra se a conclusão cai nesses casos |
| Sem recusa explícita | A pessoa só pode bloquear ou denunciar, o que pesa na reputação da conta, e a LGPD prevê direito de oposição | **Aceito pelo dono do produto**; reconsiderar se aparecerem reclamações |
| Visitas sem `?ref` | Sem contato conhecido, não há recuperação | Contam só na métrica de abandono, sem reenvio |
| Estado do formulário na webview do Instagram | A webview pode perder a sessão ao fechar | Decisão 8: a sessão ligada ao contato permite retomar |
| Respostas parciais guardadas | Dados pessoais de quem não concluiu | Decisão 9: apagar após 7 dias, mantendo só o registro anônimo de abandono por pergunta |

## Dívida técnica com prazo

Fraquezas conhecidas e visíveis no código público. A correção do segredo do cron entra na entrega 1 (decisão 5). As outras duas ficam para a entrega 2:

- Login por senha única sem limite de tentativas.
- Envio do formulário sem validação, limite ou deduplicação no servidor.

## Pontos em aberto

- Confirmar se o produto exige que a pessoa responda por DM antes de receber o link. Isso decide se há janela de 24 horas aberta ou só a resposta privada ao comentário (válida por até 7 dias, uma mensagem).
- Como o apagamento após 7 dias será executado (rotina agendada no banco) e como verificá-lo.
- Conteúdo dos follow-ups atuais, que passam a falar do formulário inacabado.
