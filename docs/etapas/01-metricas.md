# Etapa 1: métricas

Decidida em 27/11/2026, a partir do problema revisto na [Etapa 0](00-diagnostico.md): a passagem do lead ao time perde valor.

## Métrica principal

**Conversas comerciais por semana**, medidas em janela de quatro semanas.

Definição (primeira versão): lead que respondeu à abordagem do time. Inclui respostas negativas, como "não tenho interesse". A métrica mede, portanto, se o lead é **alcançável**, e não se há interesse. A versão seguinte deve separar "respondeu" de "respondeu com interesse".

Por que janela de quatro semanas: o volume é de cerca de dois leads por dia, e a taxa de resposta tende a ser baixa. Em semanas isoladas o número oscila entre valores pequenos e não indica tendência.

## Árvore de métricas

| Papel | Métrica | O que mostra | Dado hoje |
|---|---|---|---|
| Principal | Conversas comerciais por semana | Valor entregue ao time | Não existe |
| Apoio | Contatos válidos entre os leads | Qualidade do dado que chega ao CRM | Não existe |
| Apoio | Tempo até o primeiro contato | Se o lead esfria antes da abordagem | Não existe |
| Proteção | Taxa de conclusão do chat | Atrito: validar contato não pode afastar quem responde | Não existe |
| Proteção | Leads totais por mês | Demanda: melhorar a qualidade não pode custar volume | Existe |

## Linha de base disponível

| Mês | Leads no chat |
|---|---|
| Ago/2026 | 52 |
| Set/2026 | 84 |
| Out/2026 | 26 |
| Nov/2026 (parcial) | 70 |

A variação entre meses acompanha o volume de contatos no Instagram, e por isso a métrica de proteção precisa ser lida junto com os contatos recebidos.

## Lacunas de medição

| Lacuna | Consequência |
|---|---|
| O lead só é gravado quando o chat termina | Não há taxa de conclusão nem abandono por pergunta |
| Não há registro da resposta do lead à abordagem | A métrica principal não pode ser calculada |
| Não há horário do primeiro contato | Não há tempo até o primeiro contato |
| Não há validação de contato no servidor | A taxa de contatos inválidos é desconhecida |

## Decisões e ressalvas

- **Metas:** não definidas. Serão fixadas depois de quatro semanas de medição e congeladas antes de qualquer mudança no produto.
- **Saúde da conta do Instagram:** não entrou nas métricas de proteção, apesar de o bloqueio da conta ter sido citado como dor do gestor. Fica registrado como risco sem métrica.
- **Custo por lead:** fora das métricas, porque o custo atual é próximo de zero. Volta se a IA entrar no produto.
- **Tensão conhecida:** validar o contato cria atrito e pode reduzir o volume de leads. A leitura conjunta de "contatos válidos", "conclusão do chat" e "leads totais" evita comemorar uma melhora que custou demanda.
