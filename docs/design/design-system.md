# Design system

Referência: o projeto "ABC app | UX / UI" no Behance (app de inglês, 2024, conceito). Lido a partir de oito imagens da galeria, em 09/12/2026. A referência é um app móvel; aqui ela é adaptada para web. O que segue é interpretação, não cópia.

![Vitrine do design system](vitrine.png)

A vitrine roda em `/design-system` (só em desenvolvimento). O código dos componentes está em `src/components/ds/index.tsx`.

## Princípios

1. **Cor como categoria.** Cada item ocupa um cartão de cor chapada. A cor identifica, não decora.
2. **Cartões empilhados.** Em lista, cada cartão entra por baixo do seguinte.
3. **Tudo arredondado.** Cartões grandes têm raio de 32 px. O que é pequeno vira pílula.
4. **Texto grande e leve.** Pesos 300 e 400. Sem negrito.
5. **Sem sombra.** A separação vem da cor, do contorno fino e do espaço.
6. **Documentar em colunas.** Rótulo cinza pequeno no topo, linha fina e numeração entre parênteses: (A), (B).

## Tokens

### Cores (lidas da página de identidade da referência)

| Nome | Valor | Token | Uso |
|---|---|---|---|
| Smoky White | `#EFF0F6` | `--field` | Campos, abas, balão do sistema |
| Purple | `#D9B8F3` | `--tone-lilac` | Cartão |
| Old flax | `#DFF37D` | `--tone-lime` | Cartão |
| Jet Black | `#292B2D` | `--ink` | Texto, botão principal, barra de navegação |
| Royal Blue | `#4558C8` | `--tone-blue`, `--brand` | Cartão, foco, progresso |
| Salmon orange | `#EE5E37` | `--tone-orange` | Cartão |

- Texto sobre lilás e lima: escuro. Sobre azul, laranja e preto: branco.
- **Contraste não verificado.** O branco sobre laranja `#EE5E37` é o par de maior risco e precisa ser medido antes de uso em texto pequeno.

### Tipografia

- Referência: SF Pro Display, Regular e Light. A fonte é da Apple e não tem licença para web.
- **Decisão:** Inter, de aparência próxima e livre. Alternativa descartada: manter a fonte do projeto anterior.
- Escala da referência: 48, 36, 24, 16 e 12 px (H1 a H5).

### Forma

| Elemento | Regra |
|---|---|
| Cartão | Raio 32 px |
| Campo, botão, aba, etiqueta | Pílula |
| Etiqueta | Contorno de 1 px na cor do texto |
| Ícone | Lucide, traço de 1,5 px |
| Altura de botão e campo | 48 px |

## Componentes

| Componente | Função | Origem na referência |
|---|---|---|
| `SectionHeader` | Cabeçalho (A) Assunto, Sobre, com linha fina | Páginas de documentação |
| `H1`, `H2`, `H3`, `Body`, `Caption` | Escala tipográfica | Página de tipografia |
| `Button` (principal, secundário, texto) | Ação. Principal em Jet Black | Botões Know / Learn |
| `ArrowButton` | Botão circular escuro com seta, canto do cartão | Cartões da lista |
| `Tag` | Pílula com contorno | Nível e quantidade de palavras |
| `Segmented` | Abas em pílula | Learn new words / Review words |
| `SearchField`, `Field` | Campos em pílula cinza | Busca |
| `Surface` | Superfície branca ou escura, cantos de 32 px | Cartões de persona |
| `ToneCard`, `CardStack` | Cartão de cor chapada, empilhado | My collections |
| `navItemClass` | Item da barra lateral em pílula, ativo em Jet Black | Barra inferior da referência, adaptada para web |
| `Progress` | Barra de progresso em pílula | Porcentagem por coleção |
| `FlowNode` | Nó claro (passo), escuro (resultado), pílula (tela) | JTBD e user flow |
| `Bubble` | Mensagem de chat do sistema e do lead | Tela de chat do app |

## Logo

Um "c" aberto em Royal Blue, de comentário, com um ponto Salmon orange na abertura: o lead que entra. Detalhes, versões e regras em [`../branding/branding-book.md`](../branding/branding-book.md). Arquivo em `public/logo.svg`, componente em `src/components/Logo.tsx`.

## Adaptação para web

A referência é um app móvel com barra de navegação flutuante. Por ser um sistema web, **não há menu flutuante**. A organização é a do sistema anterior: barra lateral com Dashboard, Automações e Formulários, Sair no rodapé e gaveta no celular. O visual da barra segue o sistema: itens em pílula, ativo em Jet Black.

## Mapa para as telas do produto

| Tela | Componentes |
|---|---|
| Lista de formulários e automações | `CardStack` com `Tag` e `ArrowButton`; uma cor por item |
| Formulário em chat | `Bubble`, `Field`, `Progress`, `Button` |
| Painel de métricas | `Surface` claro e escuro, `Progress`, `Segmented` para o período |
| Lista de abandonos | `Surface` por pessoa, `Tag` com a pergunta em que parou |
| Navegação | Barra lateral (gaveta no celular), como no sistema anterior, com `navItemClass` |

## O que a referência não cobre

- **Tabelas e listas densas.** A referência tem poucos itens grandes. O painel precisa de listas e números.
- **Gráficos.** Nenhum nas imagens lidas. Não há componente de gráfico ainda.
- **Estados de erro, vazio, carregamento e desativado.** Só o desativado do botão foi definido, sem base na referência.
- **Acessibilidade.** Foco visível só nos campos. Contraste e navegação por teclado não foram avaliados.
- **Responsividade.** A referência é móvel. A vitrine foi conferida em 1280 px de largura, não em celular.

## Limites desta versão

- Os componentes não têm estado. Aba, campo e busca na vitrine são estáticos.
- **Todas as telas já usam o design system:** barra lateral, login, dashboard, automações, formulários, formulário em chat, criar e editar, políticas. Conferidas com dados fictícios em `/design-system/telas` (dashboard, chat, formulários e automações, criar). **Nenhuma foi testada com dados reais nem com o banco.**
- **A miniatura da mídia** na lista de automações foi removida; o cartão não tem lugar para ela.
- **Faltam estados de erro e carregamento** e a revisão de acessibilidade.
