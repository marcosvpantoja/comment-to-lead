# Etapa 9: plano de lançamento e riscos da entrega 1

A entrega 1 mexe num sistema em uso com leads reais. Este plano define como ela iria ao ar sem quebrar o que existe e quando recuar. A entrega 1 continua sendo especificação: nada aqui foi executado.

## Decisões

| Decisão | Alternativas descartadas | Motivo |
|---|---|---|
| **Duas fases.** A: sessão e painel, sem mudar nenhuma mensagem. B: lembretes condicionais, depois de alguns dias de dados confiáveis | Tudo de uma vez; tudo junto com chave por funcionalidade | Uma falha na fase A não afeta o que a pessoa recebe. A fase B só liga depois de a sessão ser conferida. Custo: a recuperação demora alguns dias para começar |
| **Migração só aditiva**: tabela de sessões e colunas opcionais, sem alterar nem apagar o que existe | Reorganizar as tabelas junto | O código antigo continua funcionando e a reversão é desligar o código novo |
| **Cópia dos dados antes da migração** | Migrar sem cópia | Protege o histórico de leads. Custo: guardar uma cópia com dado pessoal, que deve ser apagada depois da janela de observação |
| Testar a migração num **banco de teste** antes da produção | Testar direto na produção | O esquema muda num sistema em uso |

## Sequência

1. Cópia do banco.
2. Migração aditiva no banco de teste e conferência.
3. **Fase A:** migração na produção, código de sessão e painel. As mensagens continuam como antes.
4. Conferir por alguns dias: sessões criadas só por pessoas, conclusão batendo com os leads gravados, sem erro de gravação.
5. **Fase B:** ligar os lembretes condicionais e a verificação da janela de 24 horas.
6. Duas semanas de acompanhamento (abaixo).
7. Apagar a cópia do banco.

## Acompanhamento nas duas primeiras semanas da fase B

| O que observar | Gatilho para voltar ao modo antigo |
|---|---|
| Taxa de conclusão | Queda abaixo da linha de base da fase A, além do limite escrito **antes** do lançamento |
| Falhas de envio, restrição ou queda de alcance pela Meta | Qualquer aumento de erros, aviso de restrição ou queda de alcance |
| Reclamações, denúncias ou bloqueios de pessoas | Qualquer sinal. Sem palavra de saída, é o único indício de incômodo |
| Lembretes enviados a quem já concluiu | Qualquer caso: a regra tem erro. Deve ser zero |

## Reversão

- **Fase B:** voltar os lembretes ao modo antigo (sem consulta à sessão). Os dados de sessão continuam sendo gravados.
- **Fase A:** desligar o código novo. A tabela de sessões fica sem uso e não afeta nada.
- Não há reversão do banco: a migração é aditiva, e por isso a reversão é de código.

## Riscos

| Risco | Efeito | Tratamento |
|---|---|---|
| Sessões criadas por robôs de prévia | Abandono inflado | Criar sessão só quando a página carrega no navegador. Conferir na fase A |
| Linha de base da conclusão com poucos dados | Gatilho de queda sem sentido estatístico | Medir por semanas e aceitar que quedas pequenas não são conclusivas |
| Lembrete adiantado em horário ruim | Incômodo, sem sinal próprio | Acompanhar reclamações. Registrado na arquitetura |
| Cópia do banco com dados pessoais | Exposição | Guardar com acesso restrito e apagar ao final |
| Segredo do cron na querystring | Qualquer um que conheça a URL aciona o envio | Corrigido na entrega 1 (decisão 5 da arquitetura). Até lá, risco conhecido |

## Limites

- Os limites dos gatilhos ainda não foram escritos. Precisam ser fixados e congelados antes da fase B.
- Não há ambiente de teste definido: onde roda o banco de teste é decisão pendente.
- Não há alerta automático. O acompanhamento é manual, e a meta de duas semanas depende de alguém olhar o painel.
