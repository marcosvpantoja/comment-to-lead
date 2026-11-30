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
