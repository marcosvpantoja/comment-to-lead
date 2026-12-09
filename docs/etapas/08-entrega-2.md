# Etapa 8: entrega 2 e roteiro

A entrega 2 corrige com base no que a entrega 1 e o plano de validação mostrarem (`07-plano-de-validacao.md`). Alguns itens entram sempre, por serem risco. Outros entram só se o dado pedir.

## Itens e condições

| Ordem | Item | Entra | Condição | Hipótese ou risco |
|---|---|---|---|---|
| 1 | **Limite de envios e deduplicação do formulário no servidor** | Sempre | Nenhuma | Fraqueza conhecida no código público: o envio do formulário não tem validação, limite nem deduplicação |
| 2 | **Pergunta de correção do contato**: o chat avisa que o contato parece incorreto e pede de novo antes de concluir | Só com o dado | H4 mostrar taxa relevante de contatos inválidos. O limite é escrito antes de olhar o dado | H4 |
| 3 | **Aviso de lead novo ao time** | Só com o dado | H5 sugerir que o tempo até a abordagem pesa, ou se o time relatar lead que esfria | H5 |
| 4 | **Contas individuais e dois fatores** no painel | Sempre, depois dos anteriores | Nenhuma | Senha única protegendo dado pessoal |
| 5 | **Triagem de respostas por IA** | Só com o dado | Critérios de sucesso da `06-hipotese-ia.md` atendidos | H-IA |

## Decisões

| Decisão | Alternativas descartadas | Motivo |
|---|---|---|
| Parte de segurança entra sempre; validação de contato só com o dado | Tudo condicionado ao dado; tudo sempre | Separa risco de hipótese. Uma falha conhecida não deve depender de número de produto, e a validação de contato reduz volume sem prova de que o problema existe |
| Contato inválido: **pedir correção no chat** antes de concluir | Aceitar e marcar como suspeito; bloquear o envio | Pega o erro quando a pessoa pode corrigir. Custo: atrito no fim do formulário |
| Ordem: validação no servidor, aviso de lead novo, depois login e contas | Aviso primeiro; ordem decidida só pelos dados | A validação resolve segurança e H4 na mesma mudança. Contas individuais não dependem de dado |

## Proteção da pergunta de correção

A pergunta de correção pode reduzir a conclusão. Antes de ir ao ar para todos:

- A taxa de conclusão da entrega 1 fica como linha de base, medida no painel.
- Se a conclusão cair mais do que o limite definido antes do lançamento, a pergunta é desligada ou suavizada. O limite é escrito antes e não muda depois.

## O que a entrega 1 precisa mostrar

| Para entrar | O painel ou a validação precisa mostrar |
|---|---|
| Pergunta de correção do contato | Taxa de formatos inválidos relevante (H4) e conclusão estável |
| Aviso de lead novo | Evidência de que a demora pesa (H5) ou relato do time |
| Triagem por IA | Respostas ao lembrete 3 em volume que justifique o experimento, e critérios da avaliação atendidos |

## Fora de escopo

- Registro de resposta e de primeiro contato no CRM.
- Pontuação de leads.
- Disparo ativo para quem nunca interagiu.

## Limites

- Sem estimativa de esforço nem de prazo. Sem priorização numérica, por falta de dados.
- Os limites que ativam cada item ainda não foram escritos. Eles precisam ser fixados antes de olhar o dado.
