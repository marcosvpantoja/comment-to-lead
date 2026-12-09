# Etapa 2: estratégia e priorização

Decidida em 27/11/2026, a partir do problema e das métricas das etapas [0](00-diagnostico.md) e [1](01-metricas.md).

## Como o produto funciona (esclarecimentos que moldam o escopo)

- O "chat" de qualificação é um **formulário em formato de conversa, aberto numa webview** pelo link enviado na DM.
- As mensagens da automação são uma **sequência de disparos**. O sistema **não analisa a resposta do lead na DM**.
- A resposta do lead no formulário define se o time comercial o aborda ou não.
- A abordagem e a resposta do lead à abordagem acontecem fora do sistema, no contato manual.

Consequências: o abandono pode ser medido no formulário, mas a webview do Instagram pode perder o estado se a pessoa sair. A métrica principal (conversas comerciais) não pode ser calculada dentro do sistema sem um registro novo.

## Estratégia

**Medir antes de corrigir.** O problema escolhido é a passagem do lead ao time perder valor, mas o sistema hoje só registra quem termina o chat e quantos leads chegam. Corrigir sem medir deixaria qualquer melhoria sem prova.

| Entrega | Objetivo | Conteúdo |
|---|---|---|
| 1. Medir | Tornar o funil visível | Registro de abandono por pergunta e painel de métricas |
| 2. Corrigir | Atacar contato falso e lead frio | Candidatos: validação de contato no servidor, limite de envios, alerta de lead novo. Decidida com os dados da entrega 1 |

## Primeira entrega: abandono por pergunta

Escolhida entre quatro candidatos para ser a primeira coisa registrada: abandono por pergunta, resposta do lead à abordagem, validação de contato e horário do primeiro contato.

| Critério | Motivo |
|---|---|
| Automática | Não depende de registro manual, que costuma falhar |
| Desbloqueia duas medidas | Taxa de conclusão do chat (proteção) e a hipótese H3 |
| Base do painel | O painel de métricas precisa dessa informação |

**Limite reconhecido:** abandono por pergunta mede uma métrica de proteção, não a principal. Conversas comerciais continua sem medição dentro do sistema depois da entrega 1.

## Backlog

| Item | Situação | Motivo |
|---|---|---|
| Registro de abandono por pergunta | Entrega 1 | Ver acima |
| Painel de métricas | Entrega 1 | Torna conclusão, abandono e leads visíveis |
| Validação de contato no servidor | Entrega 2 (candidato) | Ataca H4; mexe no formulário ao vivo, por isso espera a linha de base de conclusão |
| Alerta de lead novo para o time | Entrega 2 (candidato) | Ataca H5; depende de saber o tempo atual até o primeiro contato |
| Registro de resposta e primeiro contato no CRM | Fora de escopo agora | Exige registro manual; a métrica principal permanece fora do sistema por enquanto |
| Pontuação de leads | Fora de escopo | Priorização não foi apontada como dor; o CRM já etiqueta qualificado ou não |
| Disparo ativo de mensagens | Fora de escopo | Risco de bloqueio da conta e de política da Meta |

## Revisão posterior

Esta estratégia foi escrita antes da leitura do código e do pedido de recuperar quem abandona. O escopo da entrega 1 cresceu (sessões, lembretes condicionais, lista de abandonos e limite de tentativas no login) e a entrega 2 foi detalhada com condições. Valem `03-arquitetura.md`, `04-requisitos.md` e `08-entrega-2.md`. Motivos em `evolucao.md`.

## Tensão registrada

O problema escolhido (contato falso, lead frio) é atacado só na entrega 2. A entrega 1 mostra o problema sem corrigi-lo, e a métrica principal segue sem medição no sistema. A escolha foi feita de forma consciente, para decidir a correção com dados.

## Priorização

Não foi aplicado RICE: não há dados para estimar alcance e impacto, e números estimados dariam falsa precisão. A ordem se justifica por dependência (medir antes de corrigir) e por risco (mexer no formulário ao vivo só com linha de base).
