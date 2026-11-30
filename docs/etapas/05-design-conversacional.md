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
