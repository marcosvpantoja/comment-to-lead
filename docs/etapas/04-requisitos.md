# Etapa 4: requisitos e histórias da entrega 1

Histórias escritas na ordem de dependência. Cada uma tem critérios de aceite verificáveis. As decisões de arquitetura citadas estão em `03-arquitetura.md`.

## História 1: registrar o progresso do formulário

**Como** gestor da PME, **quero** saber até onde cada pessoa chegou no formulário **para** medir onde ela desiste e permitir que o time a recupere.

**Por que vem primeiro:** os lembretes condicionais, a lista de abandonos e a medição dependem da sessão.

### Critérios de aceite

| # | Dado | Quando | Então |
|---|---|---|---|
| 1 | Uma pessoa recebeu o link com `?ref` | A página carrega no navegador dela | Uma sessão é criada, ligada ao contato do Instagram, no estado "em andamento", com horário de abertura e de última atividade |
| 2 | Um robô de prévia de link acessa a URL | A página não é executada no navegador | Nenhuma sessão é criada |
| 3 | A pessoa responde uma pergunta | A resposta é enviada | A sessão guarda a última pergunta respondida, a resposta parcial e atualiza a última atividade |
| 4 | A pessoa conclui o formulário | O lead é gravado | O lead segue para a planilha e o CRM como hoje, e a sessão passa a "concluído" |
| 5 | A pessoa fecha a webview e reabre o link | A página carrega com o mesmo `?ref` | O formulário retoma da última pergunta respondida, com as respostas anteriores preenchidas |
| 6 | A página abre sem `?ref` | A página carrega no navegador | Uma sessão anônima é criada, sem contato ligado. Ela conta na métrica de abandono e não gera lembrete |
| 7 | Uma sessão não concluída tem mais de 7 dias | A rotina de limpeza roda | As respostas parciais são apagadas e o registro anônimo de abandono por pergunta permanece |
| 8 | A gravação da sessão falha | A pessoa está preenchendo | O formulário continua funcionando e a falha é registrada, sem bloquear a conclusão |

### Fora desta história

- O lembrete que consulta a sessão (história seguinte).
- O painel e a lista de abandonos.
- Validação do contato informado no formulário (entrega 2).

### Riscos e limites

- **A sessão nasce ao abrir o link**, então ela mede a perda entre receber o link e começar. A contagem só vale se o filtro de robôs funcionar (critério 2).
- **Respostas parciais são dado pessoal.** Por isso o critério 7 existe, e a política de privacidade da página precisa citar o registro do progresso.
- **Critério 8 reconhece um custo:** falha silenciosa na sessão pode subestimar o abandono. A falha registrada permite medir o tamanho do erro.

### Pontos em aberto

- Como o formulário distingue "retomar" de "recomeçar" quando a pessoa quer refazer a resposta.
- Texto do aviso de privacidade no início do formulário.

## História 2: lembrete que respeita o estado da pessoa

**Como** gestor da PME, **quero** que o lembrete saia só para quem ainda não concluiu, com um texto que retome de onde a pessoa parou, **para** recuperar o abandono sem incomodar quem já preencheu.

**Depende de:** história 1 (a sessão precisa existir).

### Critérios de aceite

| # | Dado | Quando | Então |
|---|---|---|---|
| 1 | A sessão da pessoa está "concluído" | Chega o horário de um lembrete | O lembrete não é enviado e o motivo "já concluiu" fica registrado |
| 2 | Houve atividade na sessão nos últimos 15 minutos | Chega o horário de um lembrete | O lembrete é adiado e reavaliado depois, sem consumir um dos três follow-ups |
| 3 | A sessão está "em andamento" com respostas parciais | O lembrete é enviado | O texto usa o modelo de retomada, cita a pergunta em que a pessoa parou e o link retoma de onde parou |
| 4 | A pessoa não abriu o link (não há sessão) | O lembrete é enviado | O texto é o lembrete atual da automação |
| 5 | O horário do lembrete cai depois do fim da janela de 24 horas | O envio é avaliado | O lembrete é adiantado para caber na janela, respeitando os 15 minutos de inatividade. Se não houver como, não é enviado e o motivo "janela fechada" fica registrado |
| 6 | A pessoa já recebeu a mensagem inicial e três follow-ups | Qualquer novo envio seria feito | Nada é enviado, mesmo que a sessão continue em andamento |
| 7 | Um lembrete não saiu por qualquer motivo | O time abre o painel | O caso aparece na lista de abandonos com o motivo e a pergunta em que parou |
| 8 | O envio falha na Meta | O sistema tenta enviar | A falha é registrada como hoje e o lembrete não conta no limite de três |
| 9 | Muitos envios ao mesmo tempo | O limite de 200 por hora é atingido | O restante espera a próxima hora, como hoje |

### Decisões desta história

- O texto de retomada é um **modelo escrito pelo dono do produto, com campos** preenchidos pelo sistema, como o nome da pergunta em que parou. Alternativa descartada: IA redigindo cada mensagem. Motivo: com cerca de dois leads por dia o ganho é incerto, há risco de texto inadequado enviado pela conta e não há linha de base para provar melhora. A IA continua só como ajuda para redigir o modelo no painel.
- A hipótese de usar IA para personalizar fica registrada para a entrega 2, com a taxa de retomada como critério de sucesso.

### Fora desta história

- Palavra de saída (decisão 7 da arquitetura).
- Lembretes novos além dos três follow-ups.
- Envio ativo a quem nunca tocou no botão de confirmação.

### Riscos e limites

- **Adiar sem consumir o limite** (critério 2) pode empurrar o envio para o fim da janela. Por isso o critério 5 trata o limite da janela.
- **O horário continua contado do toque**, não do abandono. Ele só deixa de interromper quem preenche por causa do critério 2.
- **Adiantar para caber na janela** pode enviar à noite. A medição de conclusão por horário de envio mostra se isso pesa.

### Pontos em aberto

- Margem de segurança antes do fim da janela de 24 horas.
- Texto do modelo de retomada e nome da pergunta usado no campo (nome interno ou pergunta por extenso).

## História 3: lista de abandonos no painel

**Como** quem aborda os leads, **quero** ver quem abandonou o formulário, onde parou e há quanto tempo, **para** chamar primeiro quem ainda está quente e recuperar quem escapou da automação.

**Depende de:** histórias 1 e 2.

### Critérios de aceite

| # | Dado | Quando | Então |
|---|---|---|---|
| 1 | Existe uma sessão com contato, não concluída e sem atividade há mais de 15 minutos | O time abre a lista | A pessoa aparece com o @ do Instagram (com link para o perfil), a pergunta em que parou, há quanto tempo parou, o motivo de o lembrete não ter saído e as respostas parciais já dadas |
| 2 | A pessoa conclui o formulário depois | O time atualiza a lista | Ela sai da lista e a sessão passa a "recuperado" ou "concluído" |
| 3 | A sessão não tem contato (sem `?ref`) | O time abre a lista | Ela não aparece. Conta só na métrica de abandono |
| 4 | A sessão passou de 7 dias sem conclusão | A limpeza roda | Ela sai da lista e as respostas parciais são apagadas |
| 5 | Existem vários abandonos | O time abre a lista | A ordem padrão mostra primeiro quem parou há menos tempo |
| 6 | Não há nenhum abandono | O time abre a lista | A tela mostra um estado vazio com explicação |
| 7 | A pessoa não está logada | Alguém acessa a lista | O acesso é negado (ver história 4) |

### Decisões desta história

- **Todas as quatro informações aparecem na linha**, inclusive as respostas parciais. Elas ajudam a decidir quem vale abordar (faturamento e uso de IA pesam na abordagem). Custo reconhecido: expõem dado pessoal parcial a quem usa o painel, o que motivou a história 4.
- **Ordem padrão por quem parou há menos tempo**, porque a dor relatada é o lead que esfria.

### Fora desta história

- Marcar na lista que o time já chamou a pessoa (registro de abordagem no sistema, fora do escopo).
- Envio de mensagem pelo painel.

### Pontos em aberto

- Filtros e ordens alternativas, que só valem se o volume crescer (hoje cerca de dois leads por dia).

## História 4: limite de tentativas no login do painel

**Como** gestor da PME, **quero** que o painel bloqueie quem tenta adivinhar a senha **para** proteger as respostas parciais que a lista de abandonos passa a mostrar.

**Por que está na entrega 1:** era dívida da entrega 2, mas a lista de abandonos passa a expor dado pessoal atrás de uma senha única. Motivo registrado na evolução.

### Critérios de aceite

Os valores abaixo são o ponto de partida e podem ser ajustados.

| # | Dado | Quando | Então |
|---|---|---|---|
| 1 | Um endereço errou a senha cinco vezes em 15 minutos | Faz uma nova tentativa | O acesso é bloqueado por 15 minutos, mesmo com a senha correta |
| 2 | O endereço está bloqueado | Tenta entrar | A mensagem não diz se a senha estava certa nem quanto falta para liberar |
| 3 | O endereço acertou a senha antes do limite | Entra | O contador zera |
| 4 | O bloqueio termina | Faz uma nova tentativa | O login volta a funcionar |
| 5 | Há muitas falhas seguidas de endereços diferentes | O time consulta o registro | As tentativas ficam registradas, sem guardar a senha digitada |

### Fora desta história

- Troca da senha única por contas individuais e autenticação em dois fatores.
- Esse segundo passo continua como dívida, agora com a razão de que a senha única protege dado pessoal.

### Riscos e limites

- O limite por endereço não impede um ataque distribuído em muitos endereços. Reduz o risco, não o elimina.

## História 5: painel de métricas da entrega 1

**Como** gestor da PME, **quero** ver onde as pessoas desistem, quantas concluem e se os lembretes recuperam alguém, **para** decidir a entrega 2 com dados e não com palpite.

**Depende de:** histórias 1 e 2.

### Critérios de aceite

| # | Dado | Quando | Então |
|---|---|---|---|
| 1 | Existem sessões de um funil | O gestor abre o painel | Para cada pergunta, o painel mostra quantas pessoas chegaram e quantas saíram, e separa quem abriu e não respondeu nada |
| 2 | Existem sessões abertas e concluídas | O gestor abre o painel | A taxa de conclusão é sessões concluídas sobre sessões abertas, com o período padrão de quatro semanas |
| 3 | Pessoas concluíram depois de lembretes | O gestor abre o painel | O painel mostra conclusões sem lembrete e depois do primeiro, do segundo e do terceiro, atribuindo cada conclusão ao último lembrete enviado antes dela |
| 4 | Existem leads concluídos desde julho | O gestor abre o painel | Leads por mês aparecem com o histórico anterior à entrega, mantendo a linha de base |
| 5 | Qualquer número tem menos de 30 casos | O painel o mostra | O valor absoluto aparece ao lado do percentual e a amostra é marcada como pequena |
| 6 | Existem sessões sem `?ref` | O painel calcula o abandono | Elas entram no abandono e na conclusão, e ficam fora do efeito dos lembretes |
| 7 | O gestor escolhe outro período | Troca o filtro | Todas as métricas se recalculam para o período |
| 8 | A entrega ainda não completou o período escolhido | O painel mostra dados | Ele avisa desde quando há dados de sessão, em vez de tratar a falta como zero |
| 9 | A pessoa não está logada | Acessa o painel | O acesso é negado (história 4) |

### Decisões desta história

- **Atribuição ao último lembrete.** É uma regra simples e declarada, não uma prova. Alternativas: comparar com um grupo sem lembrete, que exigiria deixar de recuperar quem pode ser recuperado, o que a necessidade comercial não aceita.
- **Marca de amostra pequena abaixo de 30 casos.** O valor é um ponto de partida. Com cerca de dois leads por dia e 96% deles em um único funil, as outras perguntas e funis terão números pequenos por muito tempo.

### Limites reconhecidos

- **O efeito dos lembretes é correlação.** A pessoa pode concluir sozinha logo depois de um lembrete. O painel mede associação, não prova causa.
- **A métrica principal continua fora do painel.** "Conversas comerciais por semana" depende de registrar a resposta da abordagem, que ocorre fora do sistema (decisão da estratégia). O painel mostra as métricas de apoio e de proteção.
- **Sem dados de sessão antes da entrega.** O abandono começa a ser medido do dia em que a entrega entra no ar. A hipótese de abandono continua sem dado até lá.

### Fora desta história

- Custo por lead.
- Comparação por automação além do funil.
- Registro de resposta e de primeiro contato no CRM.

## História 6: política de privacidade alcançável

**Como** pessoa que responde o formulário, **quero** encontrar como meus dados são guardados **para** saber o que acontece com o que respondo.

**Depende de:** história 1.

### Critérios de aceite

| # | Dado | Quando | Então |
|---|---|---|---|
| 1 | A política de privacidade é aberta | A pessoa a lê | Ela descreve as respostas do formulário guardadas, a finalidade (contato comercial e retomada), o prazo de 7 dias para respostas parciais e como pedir a exclusão |
| 2 | A página do formulário é aberta | A pessoa rola até o fim | Há um link para a política no rodapé, sem clique obrigatório |
| 3 | A pessoa usa o formulário | Responde as perguntas | O chat não mostra aviso próprio nem passo extra |

### Riscos e limites

- O aviso não aparece no momento da resposta. Risco aceito pelo dono do produto, ver `05-design-conversacional.md`.
