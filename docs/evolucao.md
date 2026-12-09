# Evolução do produto e das decisões

Registro cronológico. Cada mudança traz antes, depois, motivo e fonte.

## 27/11/2026

| Decisão | Antes | Depois | Motivo e fonte |
|---|---|---|---|
| Base do case | Repositório com a Central de Funis (v0) | Mesmo repositório com a automação de Instagram (v1), v0 preservada na tag `v0-central-de-funis` | A v1 é o produto em uso e sucessora da v0. Decisão do dono do produto |
| Persona alvo | Criadores de conteúdo e PMEs | PME que vende serviço; criadores como expansão | O uso real e os dados são de uma PME (a 29Tech) |
| Papel da IA | Aberto | Hipótese a avaliar contra a linha de base | Evitar IA sem evidência de ganho |
| Envio de mensagens | "Pode ser disparo" | DM reativa, só para quem iniciou, com opt-in pelo "seguir" | O produto real já opera assim; disparo ativo traz risco de bloqueio da conta |
| Problema principal | Lead chega sem prioridade | Lead de baixa confiabilidade que esfria antes da abordagem | O CRM já etiqueta qualificado ou não; as dores relatadas foram contato inválido e lead frio |
| Métrica principal | Não definida | Conversas comerciais por semana, janela de quatro semanas | Mais próxima do valor entregue ao time. Alternativas descartadas: contatos válidos e tempo até o primeiro contato, que ficam como apoio |
| Definição de conversa comercial | Não definida | Lead que respondeu à abordagem (inclui respostas negativas) | Registrável pelo CRM. Limite reconhecido: mede alcance, não interesse |
| Proteção | Nenhuma | Taxa de conclusão do chat e leads totais por mês | Evitam que a validação de contato reduza conversão e demanda sem aviso |
| Primeira entrega | Aberta | Registro de abandono por pergunta + painel de métricas | Automática, desbloqueia conclusão do chat e H3. Alternativas: resposta do lead, validação de contato, horário do primeiro contato |
| Ordem das entregas | Aberta | Medir (entrega 1) antes de corrigir (entrega 2) | Corrigir sem linha de base deixaria a melhoria sem prova; mexer no formulário ao vivo exige comparação |
| Funcionamento esclarecido | Chat descrito como conversa | Chat é formulário em webview; DMs são disparos sem análise de resposta | Esclarecimento do dono do produto; limita onde a métrica principal pode ser medida |

| Dados de quem abandona | Lead só gravado ao concluir; abandono só contado | Guardar quem abandona, identificado pelo @ do Instagram que já vem no link, para recuperação | Necessidade comercial relatada pelo dono do produto (28/11/2026). O link só sai pela automação, então o @ já é conhecido; contato novo não é pedido |
| Recuperação | Fora do escopo (disparo ativo e abordagem fora do sistema) | Reenvio automático da DM com o link, até duas vezes, com intervalo | Escolha do dono do produto. Tensão registrada: aumenta volume de mensagens ativas e o risco à conta do Instagram (dor "medo de a conta cair" da persona); a janela de mensagens da Meta ainda precisa ser confirmada |
| Nome do repositório | `manychat-freemium-extended` | `comment-to-lead` | O nome antigo citava marca de terceiros e não descrevia o projeto. O novo descreve o fluxo, do comentário ao lead qualificado. Decisão do dono do produto (28/11/2026) |
| Janela de reenvio | Reenvios em 1h e 20h após o abandono | Reenvio adiantado para caber na janela de 24h da Meta, contada da última mensagem da pessoa | A janela conta da última mensagem da pessoa, não do abandono (documentação da Meta). Risco registrado: horário varia por pessoa e o envio pode cair de madrugada |
| Escopo da entrega 1 | Abandono por pergunta e painel | Registro de sessões, reenvio automático e painel com lista de abandonos | Necessidade comercial do dono do produto (28/11/2026). Tensão: a recuperação age antes de existir linha de base |
| Armazenamento do progresso | Abandono só contado | Tabela de sessões ligada ao contato | Mantém a tabela de leads só com concluídos e protege planilha, CRM e taxa de conclusão |
| Agendador | Cron com segredo na querystring | Fila no banco; cron com segredo no cabeçalho | Corrige uma fraqueza conhecida e reaproveita a fila existente |
| Limite de mensagens | Dois reenvios novos somados aos follow-ups | Reenvios dentro do limite de três follow-ups | Mantém o teto por pessoa; o dono do produto usou o limite como argumento para dispensar a recusa |
| Recusa de mensagens | Palavra de saída proposta | Sem palavra de saída | Decisão do dono do produto: volume baixo por pessoa. Risco aceito e registrado (LGPD e reputação da conta) |
| Painel | Só números | Números mais lista de abandonos com motivo e pergunta | A lista é o plano B manual e mede quantos abandonos escapam da automação |
| Retomada do formulário | Recomeço do zero ao reabrir | Retomar da última pergunta respondida, com respostas parciais na sessão | Faz o reenvio levar a pessoa ao ponto do abandono. Custo: dados pessoais parciais guardados, prazo de descarte ainda em aberto |
| Retenção das respostas parciais | Sem prazo | Apagar após 7 dias; fica só o registro anônimo de abandono por pergunta | Reduz a exposição de dado pessoal. Alternativa de 30 dias descartada pelo dono do produto. Limite: o time tem 7 dias para a abordagem manual |
| Mecanismo de recuperação | Reenvios novos, uma hora após a última atividade | Lembretes atuais tornados condicionais ao estado da sessão | Leitura do código: os lembretes já existem, saem sem saber se a pessoa concluiu e nada verifica a janela de 24 horas. Reaproveitá-los mantém o teto de três e muda pouco código. Substitui as decisões de intervalo de uma hora e de reenvio novo |
| Janela de 24 horas | Cálculo a partir do abandono | Verificar no envio, contada do último toque ou resposta da pessoa; adiantar o lembrete que cairia fora | O código grava `last_user_reply_at`, mas não o lê. A abertura da janela é o toque no botão de confirmação |
| Inatividade antes do lembrete | Sem regra | Lembrete só vale após 15 minutos sem atividade na sessão | Evita interromper quem ainda preenche. Alternativas: 5 minutos (risco de interromper) e 1 hora (perde o interesse e a janela) |
| Momento da sessão | Aberto | Criar a sessão quando a página carrega no navegador da pessoa, antes de qualquer resposta | Mede a perda entre receber o link e começar. Alternativas: criar na primeira resposta (não mede quem abriu e saiu) |
| Visitas de robôs de prévia | Sem tratamento | Só criar sessão quando a tela abre no navegador | Evita inflar o abandono com aberturas que não são de pessoas. Sem lista de robôs, mais simples de explicar |
| Primeira história | Aberta | Registrar o progresso do formulário | É a base dos lembretes condicionais, da lista de abandonos e da medição |
| Texto do lembrete | Igual para todos | Modelo de retomada com campos, citando a pergunta em que a pessoa parou | Usa a sessão e fica previsível. IA redigindo cada mensagem descartada para a entrega 1: ganho incerto com poucos leads, risco de texto inadequado e sem linha de base |
| Hipótese de IA | Aberta | IA para personalizar lembretes fica como experimento da entrega 2, contra o modelo, medido pela taxa de retomada | Evita IA sem evidência de ganho e dá critério de sucesso ao teste |
| Segunda história | Aberta | Lembrete que respeita o estado da pessoa | Depende da sessão e corrige o que hoje é mais visível: lembrete para quem já concluiu |
| Conteúdo da lista de abandonos | Não definido | @ com link, pergunta e tempo, motivo de o lembrete não ter saído e respostas parciais | Ajuda o time a decidir quem chamar. Custo: expõe dado pessoal parcial no painel |
| Limite de tentativas no login | Dívida da entrega 2 | Entra na entrega 1 | A lista de abandonos passa a mostrar respostas parciais atrás de uma senha única sem limite de tentativas |
| Conteúdo do painel de métricas | Só abandono por pergunta | Abandono por pergunta, taxa de conclusão, efeito dos lembretes e leads por mês | Cobre a primeira entrega escolhida, as duas métricas de proteção e o efeito da recuperação |
| Atribuição de conclusões a lembretes | Não definida | Atribuir ao último lembrete enviado antes da conclusão | Regra simples e declarada. Grupo de comparação sem lembrete descartado: deixaria de recuperar quem pode ser recuperado. Limite: é correlação |
| Aviso de privacidade | Política só cobre dados do Instagram | Aviso só na política de privacidade, atualizada para o formulário e o progresso | Escolha do dono do produto, para não alterar o formulário. Risco aceito: a pessoa não vê o aviso na hora da resposta. Alternativas: mensagem no chat; caixa de aceite |
| Link para a política | Formulário sem link | Link discreto no rodapé do formulário, sem aviso no chat | Torna a política alcançável, condição para a decisão de usar só a política se sustentar |
| Tom do lembrete de retomada | Texto igual para todos | Curto e direto, citando a posição da pergunta em que parou | Usa a sessão e mantém o estilo de mensagens curtas. Citar a posição e não o texto evita repetir uma pergunta sensível numa DM. Alternativas: tom pessoal com atendente; foco no material |
| Diagnóstico do fluxo | Chat descrito sem webview, botão de confirmação nem lembretes | Fluxo com botão que abre a janela de 24 horas, link em webview e lembretes que não sabem se a pessoa concluiu | Esclarecimentos do dono do produto e leitura do código |
| README | Texto padrão do Next.js | Porta de entrada do estudo de caso, com estado do que existe e limites | O repositório é público e precisa dizer o que está construído e o que é plano |
| Mapa de competências | Não existia | Tabela por papel, com prova em cada documento e coluna de limite | Deixa o que o estudo defende e o que não defende visível, sem inflar a entrega |
| Implementação da entrega 1 | Aberta | Mantida como especificação, sem construir | Coerente com a regra de não alterar o sistema real. O limite está declarado no README e no mapa de competências. Alternativa: implementar a história 1 em ambiente separado, com banco de teste |
| Sequência de lembretes | Um modelo de retomada | Três lembretes: onde parou, o que ganha, oferta de ajuda | Cada um com ângulo próprio. Alternativas descartadas: reduzir esforço (mostra mais perguntas), material reservado (urgência sem prazo real) |
| Teto de follow-ups | Mensagem inicial mais três follow-ups, contando o link | Três lembretes, que somam quatro com o link | Decisão do dono do produto pelo terceiro lembrete de ajuda. Tensão registrada: só cabe no teto se o link for a mensagem inicial. Limite real a confirmar |
| Resposta ao lembrete 3 | Não definida | Time responde pelo Instagram, meta de mesmo dia útil | Caminho que já existe, sem código novo. Alternativa: aviso ao time, funcionalidade nova. Limite: sem aviso nem medição do tempo de resposta |
| Contagem do teto | Mensagem inicial mais três follow-ups, contando o link | O link é a mensagem inicial; teto de três lembretes depois dele | Resolve a tensão com a sequência de três lembretes. Limite: o código grava o link como follow-up e não impõe o teto. Número real a confirmar na configuração |
| Nome do material no lembrete 2 | Campo `{material}` sem origem | Texto fixo "o material" | Evita campo novo de configuração. Limite: genérico para vários funis; hoje 96% dos leads vêm de um funil |
| Hipótese de IA | Personalizar lembretes por pessoa, na entrega 2 | Triagem das respostas ao lembrete 3: IA classifica e sugere, o time aprova e envia | Ataca o ponto frágil do desenho (alguém precisa ler e responder) e é avaliável sem volume. Personalização descartada: ganho não mensurável com dois leads por dia |
| Avaliação da IA | Aberta | Conjunto de cerca de 30 respostas escritas, com gabarito | Respostas reais são poucas. Limite: exemplos escritos não representam o vocabulário real |
