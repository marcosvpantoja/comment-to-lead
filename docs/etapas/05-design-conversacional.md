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

- Texto do segundo e do terceiro lembretes. Repetir o primeiro não é recomendável, mas variar demais amplia o que precisa de revisão.
- Se o rascunho fala com o tom da marca 29Tech.
