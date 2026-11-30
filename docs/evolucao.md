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
