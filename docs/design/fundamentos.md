# Fundamentos visuais

Referência: o projeto "ABC app | UX / UI" no Behance (app de inglês, 2024, conceito). Foi lido a partir de oito imagens da galeria, baixadas em 09/12/2026. O projeto original é um app móvel. Aqui ele é adaptado para web, então o que segue é interpretação, não cópia.

**Ressalva sobre as cores:** os valores abaixo foram estimados a olho a partir das imagens, não medidos nos pixels. Devem ser conferidos contra a referência antes de virarem definitivos.

## Princípios que a referência mostra

| Traço | Como aparece na referência |
|---|---|
| Cor como categoria | Cada item ocupa um cartão de cor chapada própria: lilás, lima, azul e laranja. A cor identifica o item, não decora |
| Cartões empilhados | Os cartões se sobrepõem, com o seguinte entrando por baixo do anterior. O topo é arredondado |
| Cantos muito arredondados | Cartões, campos e botões têm raios grandes. Tudo que é pequeno vira pílula |
| Texto grande e leve | Títulos em peso regular ou leve, em tamanho grande, sem negrito |
| Etiquetas em pílula com contorno | Nível e quantidade aparecem em pílulas só com contorno, na cor do texto do cartão |
| Ação circular escura | Botão redondo escuro com seta, no canto do cartão |
| Navegação flutuante escura | Barra em pílula escura, com ícones lineares e o item ativo em branco |
| Ícones lineares finos | Traço único e fino, cantos arredondados, sem preenchimento |
| Documentação em colunas | Rótulos pequenos em cinza no topo de cada bloco, linha fina e numeração entre parênteses: (A), (B), (01) |

## Paleta (aproximada)

| Papel | Valor |
|---|---|
| Fundo claro | `#F6F6F8` |
| Superfície / campo | `#F0F0F2` |
| Branco | `#FFFFFF` |
| Escuro (texto, botão, barra) | `#26292B` |
| Lilás | `#DDB8F0` |
| Lima | `#DDF07A` |
| Azul | `#4556C8` |
| Laranja | `#EE5E37` |

- Texto sobre lilás e lima: escuro. Sobre azul e laranja: branco. **Contraste a verificar** com a ferramenta antes de usar. O laranja com texto branco é o par de maior risco.
- Cinza para texto secundário: derivado do escuro, com opacidade.

## Tipografia

- A referência usa **SF Pro Display**, em Regular e Light. A fonte é da Apple e não tem licença para web.
- **Decisão:** usar **Inter**, de aparência próxima e livre, como fonte do sistema. Alternativa descartada: manter a fonte atual do projeto.
- Escala da referência: 48, 36, 24, 16 e 12 px (H1 a H5).
- Pesos: 300 e 400. Negrito só em casos pontuais.

## Forma e espaço

| Elemento | Regra |
|---|---|
| Cartão grande | Raio de cerca de 32 px |
| Campo e botão | Pílula (raio total) |
| Etiqueta | Pílula com contorno de 1 px |
| Sombra | Nenhuma. A separação vem da cor e do espaço |
| Ícone | Traço de 1,5 px, cantos arredondados (biblioteca já usada no projeto: Lucide) |

## O que a referência não cobre

- **Tabelas e listas densas.** A referência tem cartões grandes e poucos itens. O painel precisa de listas e números, e isso exige decisão própria.
- **Gráficos.** Nenhum aparece nas imagens lidas.
- **Estados de erro, vazio e carregamento.** Não aparecem.
- **Tema escuro como modo.** O fundo escuro da referência é da apresentação, não do app.
- **Acessibilidade.** Não foi avaliada na referência.

## Ligação com o produto

A cor chapada por item combina com o que o sistema tem: cada **funil** ou **automação** pode ter uma cor, e o formulário em chat pode ocupar cartões. O painel de abandono por pergunta pode usar uma faixa de cor por pergunta.
