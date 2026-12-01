# Etapa 0: diagnóstico do ponto de partida

Situação em 27/11/2026. Os números são agregados; nenhum dado pessoal foi lido.

## O produto hoje

Uma automação para Instagram com formulário de qualificação, usada pela própria 29Tech para atrair PMEs com conteúdo. O fluxo tem cinco etapas:

1. A pessoa comenta uma palavra-chave (ou responde a um story, ou envia uma DM).
2. Recebe uma DM pedindo para seguir a conta, com um botão de confirmação. O toque no botão abre a janela de 24 horas da Meta.
3. O sistema envia o link do material e até três follow-ups (o link e lembretes), em horários definidos por automação. O link abre um **formulário em formato de chat, dentro da webview do Instagram**. O material só é liberado depois dele.
4. A pessoa acessa o material.
5. Vê um convite para conhecer a empresa.

As respostas do formulário seguem para uma planilha e para o CRM, onde o time decide quem abordar. A abordagem acontece fora do sistema. As DMs são disparos: o sistema não analisa a resposta da pessoa.

Os lembretes saem sem saber se a pessoa já concluiu o formulário (achado na leitura do código, ver `03-arquitetura.md`).

O repositório teve duas fases: a **v0** (Central de Funis, só o chat de qualificação, marcada com a tag `v0-central-de-funis`) e a **v1** (automação de Instagram completa, sucessora da v0).

## Números de partida

| Mês | Contatos no Instagram | Leads no chat |
|---|---|---|
| Jul/2026 | 92 | n/d |
| Ago/2026 | 493 | 52 |
| Set/2026 | 522 | 84 |
| Out/2026 | 295 | 26 |
| Nov/2026 (parcial) | 660 | 70 |
| **Total** | **2.062** | **232** |

- Cerca de 10% dos contatos viram lead (210 dos 232 leads têm origem rastreada em um contato do Instagram).
- **96% dos leads vêm de um único funil** (223 de 232).
- O produto não mede o abandono por pergunta: o lead só é gravado quando o chat termina.

## Problema

**Enunciado (revisto em 27/11/2026):** a passagem do lead ao time perde valor. O contato informado nem sempre é real, e quando é real chega frio, porque a abordagem é manual e sem medição de tempo.

Candidatos considerados: seguidor não vira lead, atendimento manual não escala, ferramentas caras e genéricas, lead sem prioridade.

**Revisão do problema principal**

| | |
|---|---|
| Antes | "O lead chega sem prioridade" |
| Depois | Lead de baixa confiabilidade e que esfria antes da abordagem |
| Motivo | O CRM já recebe a etiqueta de qualificado ou não, aplicada pelo processo comercial (tipo de empresa atendida). "Quem chamar primeiro" não foi apontado como dor. As dores relatadas foram contato falso ou inválido e lead que esfria |
| Fonte | Respostas do dono do produto sobre o uso real, 27/11/2026 |

**Ponto de atenção:** o volume é baixo (cerca de dois leads por dia). Pontuação de leads continua como refinamento possível, mas não é a dor atual. Faturamento anual e uso de IA são os campos que pesam na abordagem, e seguem como base para um critério futuro.

## Hipóteses

| # | Hipótese | Como testar | Estado |
|---|---|---|---|
| H1 | O funil concentra leads por causa do tema do material, não do desenho do chat | Por automação: contatos que receberam o link de cada funil versus leads gerados | A validar |
| H2 | O questionário qualifica de verdade, mesmo com o material como moeda de troca | Comparar respostas com o resultado da abordagem comercial | A validar |
| H3 | Há perda relevante entre receber o link e concluir o questionário | Registrar abandono por pergunta | Sem dado hoje |
| H4 | Parte relevante dos contatos informados é inválida, porque o material funciona como moeda de troca | Validar contato no servidor e medir a taxa de contatos inválidos | Sem dado hoje |
| H5 | O tempo até a primeira abordagem influencia a conversa comercial | Registrar o tempo entre o lead chegar e o primeiro contato | Sem dado hoje |
