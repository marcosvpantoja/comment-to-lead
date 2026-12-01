# Etapa 5: design conversacional e UX do formulário

## Aviso de privacidade

**Decisão (28/11/2026):** o aviso fica só na política de privacidade existente. O chat não mostra aviso próprio.

| Alternativas descartadas | Motivo |
|---|---|
| Mensagem curta no início do chat, com link | Mais visível, mas o dono do produto preferiu manter o formulário como está |
| Caixa de aceite antes de começar | Adiciona um passo e pode reduzir a taxa de conclusão, que é métrica de proteção |

**Risco aceito:** a pessoa não vê, no momento da resposta, que o progresso e as respostas parciais passam a ser guardados. Isso fica mais frágil se houver questionamento sob a LGPD.

**Achado no código:** a política atual (`src/app/privacidade/page.tsx`) trata do ID e do nome de usuário do Instagram e do token da conta, e não menciona as respostas do formulário, o registro do progresso nem o prazo de 7 dias. O formulário também não tem link para ela. Como a decisão depende só da política, ela precisa ser atualizada e alcançável.

**Condições para a decisão se sustentar:**

1. A política passa a descrever: quais respostas do formulário são guardadas, para que (contato comercial e retomada do formulário), por quanto tempo (7 dias para respostas parciais) e como pedir a exclusão.
2. O formulário ganha um link discreto para a política, sem clique obrigatório.

**Confirmado em 28/11/2026:** o formulário ganha um link para a política no rodapé, sem aviso no chat e sem passo extra. As duas condições valem como requisito da entrega 1.

## Lembrete de retomada

**Decisão (28/11/2026):** tom curto e direto, citando onde a pessoa parou.

| Alternativas descartadas | Motivo |
|---|---|
| Mais pessoal, com o nome do atendente | Parece mais pessoal do que uma mensagem automática é |
| Foco no benefício, sem citar a pergunta | Deixa de usar a sessão, que é o motivo de a retomada existir |

### Modelo do primeiro lembrete (rascunho para revisão)

Cada quebra de linha vira uma mensagem separada, como o sistema já faz. O botão acompanha a última linha.

```
Você parou na pergunta {número} de {total}.
Falta pouco para liberar o material.
[Continuar de onde parei]
```

- `{número}` e `{total}` vêm da sessão. A pergunta é citada pela posição, não pelo texto: evita repetir uma pergunta de faturamento ou de uso de IA numa DM.
- O botão leva ao link com `?ref`, que retoma da última pergunta respondida (história 1, critério 5).
- Quem não abriu o link continua com o texto atual do lembrete (história 2, critério 4).

### Pontos em aberto

- Se o rascunho fala com o tom da marca 29Tech.

## Sequência de três lembretes

**Decisão (01/12/2026):** três lembretes de retomada, cada um com um ângulo diferente. O terceiro oferece ajuda.

| # | Ângulo | Alternativas descartadas |
|---|---|---|
| 1 | Onde a pessoa parou | Foco no benefício; tom pessoal com atendente |
| 2 | O que a pessoa ganha | Reduzir o esforço que falta (mostra mais as perguntas); aviso de material reservado (urgência sem prazo real é enganosa) |
| 3 | Oferecer ajuda | Fechamento sem insistir |

Rascunhos. Cada quebra de linha vira uma mensagem separada.

```
Lembrete 2
O material continua te esperando.
Você recebe o material assim que terminar.
[Continuar de onde parei]

Lembrete 3
Teve alguma dificuldade para terminar?
Se travou em alguma pergunta, responda esta mensagem.
[Continuar de onde parei]
```

- O lembrete 3 convida a pessoa a responder. Hoje o sistema não analisa respostas: a DM cai na caixa de entrada da conta e **alguém precisa ler e responder**. Sem isso, o convite promete uma ajuda que não chega.
- A resposta da pessoa reabre a janela de 24 horas e passa a valer como nova atividade.
- O lembrete 3 é o único ponto do fluxo em que a pessoa tem como dizer que não quer mais mensagens, ainda que sem palavra de saída.

### Teto de follow-ups

**Decisão (01/12/2026):** o link é a mensagem inicial e o teto é de três lembretes depois dela. A arquitetura e as histórias usam essa contagem.

**Limite:** no código o link é gravado como um follow-up do tipo `link_message`, e o limite não está imposto em lugar nenhum. A contagem vale como regra de produto. A configuração real das automações ainda não foi verificada e pode ter outro número.

### Nome do material

**Decisão (01/12/2026):** o lembrete 2 diz sempre "o material", sem campo.

| Alternativas descartadas | Motivo |
|---|---|
| Campo novo com o nome do material | Um campo a mais para preencher, e o dono do produto preferiu não adicionar configuração |
| Nome da automação | O nome interno costuma ser técnico e pode sair estranho numa DM |

**Limite:** o texto fica genérico para quem tiver vários funis com materiais diferentes. Hoje 96% dos leads vêm de um funil, então o efeito é pequeno.

### Quem responde ao lembrete 3

**Decisão (01/12/2026):** o time responde pelo Instagram, com meta de mesmo dia útil. A mensagem cai na caixa de entrada da conta e a lista de abandonos mostra onde a pessoa parou.

| Alternativas descartadas | Motivo |
|---|---|
| Aviso ao time quando chegar resposta | Funcionalidade nova, e hoje o sistema não analisa respostas |
| Trocar o lembrete 3 por um sem convite | Perde o único ponto em que a pessoa pode explicar por que travou |

**Limite reconhecido:** sem aviso, a meta de mesmo dia útil depende de alguém abrir a caixa de entrada. Não há medição do tempo de resposta. Se o volume de respostas crescer ou o prazo falhar, o aviso ao time volta como candidato à entrega 2.

### Pontos em aberto da sequência

- Confirmar o número real de lembretes configurados nas automações.
