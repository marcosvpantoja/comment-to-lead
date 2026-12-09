# Branding book: comment-to-lead

Identidade visual e de voz do sistema. Serve a quem constrói telas, escreve mensagens ou divulga o projeto. Os valores aqui são os mesmos do código (`src/app/globals.css`, `src/components/ds/index.tsx`, `src/components/Logo.tsx`).

> **Origem.** O estilo parte do projeto de UX/UI **"ABC app"** (app de inglês, conceito, 2024), publicado no Behance: <https://www.behance.net/gallery/196137615/ABC-app-UX-UI>. Foi lido a partir de oito imagens da galeria, em 09/12/2026. O nome do autor não foi registrado; **antes de divulgar o projeto, vale conferir o crédito na página e a licença de uso**. O que vem da referência está marcado como tal. A logo, o nome, a voz e os componentes de produto são próprios deste projeto.

## 1. Essência

| | |
|---|---|
| **Nome** | `comment-to-lead`, sempre em minúsculas e com hifens. Nunca "Comment to Lead" nem "CommentToLead" |
| **O que é** | Um sistema público e instalável que leva uma pessoa do comentário no Instagram ao lead qualificado |
| **Propósito** | Dar a pequenas empresas o fluxo comentário, DM, formulário e material, com o que o gratuito dos grandes não oferece |
| **Personalidade** | Direta, leve e organizada. Fala pouco e mostra o estado das coisas |
| **Não é** | Marca de uma empresa específica. O sistema é público, e nenhuma instalação carrega o nome de quem a hospeda |

## 2. Logo

![Logo e versões](img/logo.png)

**Conceito.** Um **"c" aberto**, de comentário, com um **ponto na abertura**: o lead que entra. Duas formas, uma ideia. Descartei versões com dois pontos dentro de um balão, porque eles liam como olhos e transformavam a marca em um personagem.

**Arquivos** (em `assets/`):

| Arquivo | Uso |
|---|---|
| [`logo-mark.svg`](assets/logo-mark.svg) | Principal, sobre fundo claro: anel Royal Blue, ponto Salmon orange |
| [`logo-mark-reverse.svg`](assets/logo-mark-reverse.svg) | Sobre fundo azul ou escuro: anel branco, ponto Old flax |
| [`logo-mark-mono.svg`](assets/logo-mark-mono.svg) | Uma cor só: impressão, carimbo, fundo claro neutro |
| [`app-icon.svg`](assets/app-icon.svg) | Ícone do app e da aba do navegador: quadrado arredondado azul |

**Assinatura horizontal.** A marca à esquerda e `comment-to-lead` em Inter Light, com espaçamento de letras de −0,02 em, na altura de 0,7 da marca. A assinatura é montada com texto, não é um arquivo gráfico: use a fonte do sistema.

**Regras**

- **Zona de proteção:** metade da altura da marca em todos os lados.
- **Tamanho mínimo:** 24 px de altura para a marca completa. Abaixo disso, use o ícone do app.
- **Cor do ponto:** Salmon orange sobre fundo claro. **Nunca Old flax sobre branco** (contraste 1,22:1, o ponto some). Old flax só sobre azul e escuro.
- **Não** girar, esticar, contornar, aplicar sombra ou gradiente, trocar as cores fora das versões acima, nem fechar o "c".

**Construção:** anel de raio 14,5 e traço 7 em um quadro de 48, abertura de 100° voltada para a direita, ponto de raio 4,6 centrado na abertura, extremidades arredondadas.

## 3. Cores

![Paleta](img/paleta.png)

Seis cores lidas da página de identidade da referência. Cada tom **identifica um item**, não decora: em listas, os cartões alternam lilás, lima, azul e laranja, nessa ordem.

| Nome | Valor | Token no código |
|---|---|---|
| Smoky White | `#EFF0F6` | `--field` |
| Purple | `#D9B8F3` | `--tone-lilac` |
| Old flax | `#DFF37D` | `--tone-lime` |
| Jet Black | `#292B2D` | `--ink`, `--foreground` |
| Royal Blue | `#4558C8` | `--tone-blue`, `--brand` |
| Salmon orange | `#EE5E37` | `--tone-orange` |

### Contraste (WCAG)

Calculado com a fórmula da WCAG 2.1. Texto normal pede 4,5:1; texto grande (a partir de 24 px) e elementos gráficos pedem 3:1.

| Combinação | Razão | Texto normal | Texto grande |
|---|---|---|---|
| Jet Black sobre branco | 14,21 | passa | passa |
| Jet Black sobre Smoky White | 12,50 | passa | passa |
| Jet Black sobre Purple | 8,19 | passa | passa |
| Jet Black sobre Old flax | 11,68 | passa | passa |
| Branco sobre Royal Blue | 6,03 | passa | passa |
| Jet Black sobre Salmon orange | 4,26 | **falha** | passa |
| Branco sobre Salmon orange | 3,34 | **falha** | passa |
| Old flax sobre branco | 1,22 | **falha** | **falha** |
| Royal Blue sobre Jet Black | 2,36 | **falha** | **falha** |

**Achados**

1. **No cartão laranja, o texto pequeno não passa.** O título (26 px) passa como texto grande, mas o estado ("ativa"), as etiquetas e os botões de texto dentro do cartão ficam em 3,34:1. Preto puro (`#000000`) chegaria a 6,3:1. **Isso ainda não foi corrigido no código**: a referência usa branco sobre laranja, e mudar altera o visual aprovado.
2. **Old flax nunca vai sobre branco**, nem como texto, nem como ícone.
3. **Royal Blue sobre Jet Black não é combinação válida** para texto ou ícone.

## 4. Tipografia

![Tipografia](img/tipografia.png)

- **Inter**, pesos 300 e 400. A referência usa SF Pro Display, que é da Apple e não tem licença para web.
- **Escala:** 48, 36, 24, 16 e 12 px (H1 a H5). Títulos com espaçamento de −0,02 em.
- **Sem negrito.** A hierarquia vem do tamanho e da cor, não do peso.
- **Rótulos pequenos** (12 px, cinza) para nomear campos e blocos.

## 5. Forma, espaço e componentes

![Componentes](img/componentes.png)

| Elemento | Regra |
|---|---|
| Cartão | Raio 32 px, cor chapada, **sem sombra** |
| Campo, botão, aba, etiqueta | Pílula; altura de 48 px para campo e botão |
| Etiqueta | Contorno de 1 px na cor do texto do cartão |
| Ação circular | Círculo Jet Black de 44 px com ícone branco, no canto do cartão |
| Ícones | Lucide, traço de 1,5 px, cantos arredondados |
| Pilha de cartões | Cada cartão entra por baixo do seguinte; o último fecha com cantos redondos |
| Navegação | Barra lateral com itens em pílula; **sem menu flutuante** (o da referência é de app móvel) |

Os componentes estão em `src/components/ds/index.tsx` e a vitrine roda em `/design-system`. Regras e adaptações para web em [`../design/design-system.md`](../design/design-system.md).

## 6. Voz e tom

Idioma: **português do Brasil**, tratando a pessoa por "você".

| Princípio | Como aparece |
|---|---|
| **Curto** | Uma ideia por mensagem. No chat, cada linha é um balão |
| **Direto** | Diz o que aconteceu e o que fazer: "Você parou na pergunta 3 de 5." |
| **Sem pressão** | Nada de urgência falsa ("só hoje") nem promessa que o sistema não cumpre |
| **Só o que se sabe** | A tela de preparação usa o que a pessoa respondeu e o nome do material; não descreve conteúdo que o sistema não conhece |
| **Humano, sem fingir ser** | O chat se apresenta pelo nome do atendente configurado; não finge ser uma pessoa quando é uma automação |

| Em vez de | Escreva |
|---|---|
| "Erro ao processar sua solicitação" | "Não consegui salvar. Tente de novo." |
| "Aguarde enquanto processamos" | "Conferindo seus dados" |
| "Nenhum registro encontrado" | "Nenhuma automação criada ainda." |

## 7. O que a identidade não cobre ainda

- **Gráficos de dados:** a referência não tem. Os gráficos usam Royal Blue e Jet Black por decisão própria, sem regra de série múltipla.
- **Estados de erro e de carregamento:** só há o estado desativado do botão e o erro de senha no login.
- **Tema escuro:** não existe como modo. O fundo escuro da referência é da apresentação dela.
- **Acessibilidade:** só o contraste foi calculado (seção 3). Navegação por teclado e leitor de tela não foram avaliados.
- **Aplicações da logo:** a marca foi conferida em fundo claro, azul, escuro, lima e cinza, e em 16, 24 e 32 px. **Não** foi testada impressa nem em redes sociais.
- **Direitos da referência:** a paleta é igual à da referência. Antes de divulgar o projeto fora do GitHub, vale confirmar a licença com o autor ou derivar uma paleta própria mantendo a estrutura (cor como categoria, cartões empilhados).

## 8. Como reproduzir as imagens

As imagens deste livro são páginas HTML em [`src/`](src/), capturadas em 1296 px de largura. Para refazer uma, abra o arquivo no navegador e capture a página inteira.
