# Etapa 6: hipótese de IA avaliada

Nenhum experimento foi rodado. Este documento define a hipótese, o critério de sucesso e o plano de avaliação, para que o teste possa ser executado sem novas decisões.

## Hipótese

**H-IA:** uma IA que classifica a resposta da pessoa ao lembrete 3 e sugere um rascunho de resposta reduz o esforço do time e o tempo de resposta, sem enviar texto inadequado, porque nada sai pela conta sem aprovação humana.

## Por que esta hipótese

| Alternativa | Motivo de não ser a escolhida |
|---|---|
| Personalizar o texto de cada lembrete | Com cerca de dois leads por dia o ganho não é mensurável, e a conta enviaria texto de IA sem revisão. O modelo de texto já é curto |
| Avaliar o assistente de escrita que já existe | Menor risco, mas é a menos ligada ao problema do estudo |

A triagem ataca o ponto mais frágil do desenho do lembrete 3: ele convida a pessoa a responder, mas depende de alguém ler e responder no mesmo dia útil, sem aviso e sem medição (`05-design-conversacional.md`).

## Desenho

- **Entrada:** o texto da resposta da pessoa ao lembrete 3, mais a posição da pergunta em que ela parou.
- **Saída:** uma categoria e um rascunho de resposta.
- **Categorias (rascunho):** dúvida sobre uma pergunta; problema técnico; não quer mais; quer falar com uma pessoa; outra.
- **Autonomia: classifica e sugere; o time aprova e envia.** Alternativas descartadas: só classificar (poupa menos tempo e deixa de testar geração de texto); responder sozinha nos casos simples (texto de IA sem revisão na conta e risco à reputação).
- **Regra de segurança:** a categoria "não quer mais" nunca gera rascunho de insistência. O rascunho confirma que não haverá novas mensagens.

## Avaliação

**Decisão (09/12/2026):** conjunto de cerca de 30 respostas plausíveis escritas pelo dono do produto, cada uma com a categoria correta marcada. A IA classifica e o resultado é comparado ao gabarito.

| Alternativas descartadas | Motivo |
|---|---|
| Esperar respostas reais | Com poucas respostas ao lembrete 3 pode levar meses e deixar o estudo sem números |
| Os dois, em fases | Plano mais longo e a segunda fase depende de dado que não existe |

### Critérios de sucesso (pontos de partida a confirmar)

| Critério | Como medir | Limite proposto |
|---|---|---|
| Acerto da categoria | Classificação da IA contra o gabarito | Pelo menos 80% de acerto no conjunto |
| Nenhum erro grave | Respostas "não quer mais" ou "quer falar com uma pessoa" classificadas como outra categoria | Zero no conjunto |
| Rascunho utilizável | Revisão do dono do produto: usaria com no máximo uma edição | Pelo menos 70% dos rascunhos |
| Custo | Custo por resposta no modelo escolhido | Registrado; sem limite por falta de volume |

Os limites são palpites defendidos, não derivados de dado. Devem ser confirmados antes de rodar e congelados.

### Limites do método

- **Exemplos escritos não representam o vocabulário real das pessoas.** O resultado vale como piso de viabilidade, não como estimativa de desempenho em produção.
- **O conjunto é pequeno.** Com 30 exemplos, uma diferença de poucos pontos não é conclusiva.
- **Sem medição do ganho de tempo.** O experimento mede qualidade, não o tempo economizado pelo time.

## Riscos

| Risco | Tratamento |
|---|---|
| Dado pessoal enviado a um serviço externo de IA | Enviar só o texto da resposta e a posição da pergunta, sem @ nem outras respostas. Registrar o provedor na política de privacidade |
| Rascunho inadequado aprovado por pressa | O time lê antes de enviar. Aprovação em um clique, sem enviar automático |
| Resposta fora do vocabulário de exemplo | Categoria "outra", que vai para o time sem rascunho |

## Decisão de seguir ou parar

- Os critérios foram atendidos: construir como experimento na entrega 2, medindo o tempo de resposta do time com e sem a sugestão.
- Algum erro grave ocorreu: não construir; revisar o prompt e repetir a avaliação.
- O acerto ficou abaixo do limite: manter só a classificação, sem rascunho, ou descartar.
