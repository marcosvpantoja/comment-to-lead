# Etapa 7: plano de validação das hipóteses

Nenhuma hipótese foi validada ainda. Este plano diz, para cada uma, que dado usar, como testar, o que decidiria e qual é o limite do método. Todos os testes usam agregados ou campos já existentes.

| # | Hipótese | Dado e método | Decisão que muda | Limite |
|---|---|---|---|---|
| H1 | O tema do material, não o desenho do chat, concentra os leads em um funil | Consulta agregada por automação: contatos que receberam o link contra leads (`docs/consultas/h1-funil-por-automacao.sql`) | Se as automações de outros temas convertem parecido, o chat funciona e o problema é de alcance. Se convertem muito menos, rever o desenho do chat | Associa o lead à última automação do contato. Contato em mais de uma automação distorce. Sem teste estatístico: poucos casos |
| H2 | O questionário qualifica, mesmo com o material como moeda de troca | Cruzar faturamento e uso de IA declarados com a etiqueta Qualificado/Desqualificado do CRM | Se as respostas não separam as etiquetas, o questionário não filtra e a pontuação de leads perde sentido | A etiqueta mede o critério comercial, não fechamento. Só vale se as respostas forem honestas |
| H3 | Há perda relevante entre receber o link e concluir | Entrega 1: sessões e abandono por pergunta | Se a perda concentrar numa pergunta, simplificá-la na entrega 2 | Só há dado depois da entrega 1 |
| H4 | Parte relevante dos contatos informados é inválida | Checagem automática de formato (números curtos, e-mails sem domínio válido) sobre os leads existentes | Se a taxa for relevante, validação no servidor entra na entrega 2 | Pega só erro óbvio e **subestima** o contato falso bem formatado. Uma taxa baixa não prova que o problema é pequeno |
| H5 | O tempo até a primeira abordagem influencia a conversa | Diferença entre a chegada do lead e a primeira movimentação do cartão no Trello, como proxy | Se leads abordados mais rápido respondem mais, o aviso de lead novo sobe na entrega 2 | Mover o cartão não é abordar. Aproximado. A resposta à abordagem não é registrada |

## Ordem

1. **H2 e H4 primeiro.** Usam dado que já existe e não dependem da entrega 1.
2. **H1 depois**, quando houver autorização para rodar a consulta no banco real.
3. **H5**, que depende de ler as datas do Trello.
4. **H3 por último**, porque só existe depois da entrega 1.

## Regra de decisão

Os limites que fazem uma hipótese ser aceita ou rejeitada devem ser escritos **antes** de olhar o dado e congelados. Com cerca de dois leads por dia, as diferenças pequenas não são conclusivas. O resultado de cada teste vira uma linha em `docs/evolucao.md`, mesmo quando contraria o esperado.

## Autorização

A consulta de H1 lê o banco de produção. Só roda com autorização explícita do dono do produto, como leitura agregada, sem coluna pessoal.
