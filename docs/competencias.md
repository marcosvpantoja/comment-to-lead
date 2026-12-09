# Mapa de competências

O que o estudo demonstra em cada papel, onde está a prova e o que ele **não** demonstra. A coluna de limite existe de propósito: um estudo de caso vale pelo que consegue defender.

| Papel | O que o estudo demonstra | Onde está a prova | Limite |
|---|---|---|---|
| **Gestão de produto** | Revisão do problema com evidência (de "lead sem prioridade" para "lead de baixa confiabilidade que esfria"), métrica principal com definição e limite declarado, estratégia de medir antes de corrigir e a tensão dessa escolha registrada | `docs/etapas/00-diagnostico.md`, `01-metricas.md`, `02-estrategia-e-priorizacao.md`, `07-plano-de-validacao.md`, `08-entrega-2.md` | Sem entrevistas: as personas vêm do relato do dono do produto. Sem metas nem limites de decisão fixados. Nenhuma hipótese foi validada. A métrica principal não é medida dentro do sistema |
| **Owner do produto** | Seis histórias com critérios de aceite verificáveis, ordem por dependência, itens fora de escopo com motivo e mudança de prazo justificada (limite de login da entrega 2 para a 1) | `docs/etapas/04-requisitos.md`, `docs/evolucao.md` | Sem estimativa de esforço nem de prazo. Sem priorização numérica, por falta de dados |
| **Arquitetura** | Leitura do código antes de desenhar, o que corrigiu premissas (os lembretes já existiam e saíam sem saber se a pessoa concluiu). Dez decisões com alternativas descartadas, diagrama, riscos e dívida técnica com prazo. Restrição externa tratada: a janela de 24 horas da Meta | `docs/etapas/03-arquitetura.md` | O diagrama é um nível só. Sem teste de carga nem custo. A regra de apagamento em 7 dias não está implementada nem verificada. O plano de lançamento (`09-lancamento.md`) não foi executado e não há ambiente de teste definido |
| **Desenvolvimento** | Código em uso: webhook com verificação de assinatura, fila com trava e limite por hora, integração com a Meta, planilha e CRM. A especificação aponta onde o código muda | `src/`, `supabase/` | **A entrega 1 não foi implementada.** O código em uso não nasceu deste estudo, e o estudo não o altera |
| **IA** | Decisão sobre onde a IA entra: modelo de texto com campos na entrega 1, triagem das respostas ao lembrete 3 com humano aprovando, critérios de sucesso e plano de avaliação com gabarito | `docs/etapas/06-hipotese-ia.md`, `docs/evolucao.md` | **Nenhum experimento de IA foi rodado.** É uma hipótese avaliada contra dados que ainda não existem. Sem avaliação de qualidade de texto |
| **Design de produto** | Design conversacional do lembrete (tom curto, posição da pergunta em vez do texto, estilo de mensagens curtas), decisão de privacidade com condições e risco aceito | `docs/etapas/05-design-conversacional.md` | Sem protótipo, sem teste de usabilidade e sem revisão de acessibilidade. Os textos são rascunho |

## Como o estudo trata a evidência

- **Números agregados, nenhum dado pessoal lido.** Os totais são os de julho a novembro de 2026.
- **Decisões com rastro.** Cada mudança de rumo está em `docs/evolucao.md`, com antes, depois, motivo e fonte.
- **Risco aceito com nome.** Duas escolhas do dono do produto contrariaram a recomendação: não ter palavra de saída nos lembretes e manter o aviso de privacidade só na política. Ambas estão registradas com o risco.
