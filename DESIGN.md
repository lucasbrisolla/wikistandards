# DESIGN.md

Sistema visual do Wiki Standards, extraído do que está publicado em `assets/site.css` e `assets/site.js`. Se este arquivo e o CSS divergirem, vale o CSS: corrija este arquivo.

## Princípios

- **Leitura primeiro.** O site existe para consultar texto normativo longo. A interface fica quieta; o destaque é o texto.
- **O texto normativo não se enfeita.** Estilo editorial (topo da norma, selos, destaques) vive em volta da norma, nunca altera o sentido do conteúdo.
- **Claro e escuro são equivalentes.** Os dois temas têm a mesma estrutura e o mesmo nível de contraste; o escuro não é uma inversão automática.
- **Acessível por padrão.** Contraste verificado por script, foco sempre visível, tudo operável por teclado.

## Cores

Todas as cores são tokens CSS definidos em dois blocos no topo de `assets/site.css`: `:root` (claro) e `body[data-theme-mode="dark"]` (escuro). **Os valores moram lá**; este arquivo só diz para que serve cada grupo.

| Grupo | Para que serve |
| --- | --- |
| `--surface-*` | fundos: página, sidebar, sumário, modal e botões elevados, campo, hover |
| `--ink`, `--ink-muted`, `--ink-faint` | texto principal, secundário e de contexto (placeholder, ícones) |
| `--line*` | divisores, bordas de cartão e controle, borda de campo (esta com contraste de 3:1) |
| `--link`, `--theme-color` | links no texto; cor-tema do Docsify (item ativo, barra de carregamento) |
| `--accent` | marcador decorativo coral; nunca texto |
| `--accent-ink` | o coral quando precisa ser texto, com contraste suficiente |
| `--focus` | anel de foco |
| `--md-*`, `--table-*`, `--code-*` | conteúdo markdown, que o tema do Docsify definiria sozinho |

O **acento coral** marca estado e posição (item ativo, indicador de "revogado"), nunca texto corrido.

## Tipografia

- **IBM Plex Sans** para interface e texto; **IBM Plex Mono** para código e teclas.
- Texto da norma: `1.0625rem` (17px), entrelinha `1.6` (sem unidade, acompanha o tamanho da fonte), em **coluna estreita de `39rem`: cerca de 80 caracteres por linha**, centralizada. Linhas mais longas cansam o olho nas frases longas das normas.
- Ritmo vertical: parágrafos com `1.2em` entre si; títulos com **mais espaço antes do que depois**, para ficarem junto do texto que introduzem; itens de lista numerada (que nas normas são parágrafos inteiros) com `0.65em` entre si, e alíneas curtas com `0.25em`.
- Interface: de `0.8125rem` (13px, mínimo) a `1rem`. Sempre em `rem`, para respeitar o ajuste do navegador.
- Título da norma `2.7rem` (`2.2rem` abaixo de 640px); subtítulo `1.55rem`.
- Rótulo (kicker): `0.8125rem`, 700, caixa alta, espaçamento `0.04em`.

## Layout

- Sidebar de 300px; conteúdo centralizado; sumário da página à direita a partir de 1280px.
- Duas larguras: o texto corrido (parágrafos, listas, títulos, citações) e as **tabelas** usam a coluna estreita de `39rem`, com as bordas alinhadas; tabela mais larga que a coluna rola na horizontal (as de 11 a 12 colunas de algumas normas). O contêiner, de `56rem`, é maior e dá espaço a **blocos de código**. Cabeçalho de tabela alinhado à esquerda, como as células.
- Pontos de quebra: `1280px` (sumário aparece), `1120px` (cartões em 2 colunas), `768px` (sidebar vira menu, controles descem), `640px` (busca em tela cheia).
- Cantos: cartões `18px`, modal `22px`, campos `12px`, botões redondos `999px`.
- Controles flutuantes (aparência, menu ☰, voltar ao topo, busca recolhida) compartilham o mesmo acabamento: fundo `--surface-raised`, borda `--line-control`, sombra `--shadow-float`.
- Barras de rolagem: `color-scheme` segue o tema (a barra nativa não fica branca no escuro), e as áreas com rolagem própria (sumário, lista de normas CPC, resultados da busca) usam barra fina na cor `--line-input`.

## Componentes

| Componente | Comportamento |
| --- | --- |
| **Busca** | Abre com `/` ou `Ctrl/⌘+K`. Combobox: setas movem, Enter abre, Esc fecha, Tab fica preso no diálogo. Resultado mostra código, selo de tipo, título e contexto, com o trecho que casou destacado. Estado vazio oferece sugestões. Em telas até 640px ocupa a tela inteira. |
| **Sumário da página** | Fixo à direita (≥1280px). O título "Nesta página" e o interruptor de revogados ficam parados; só a lista rola, com barra fina na cor do tema. Grupos expansíveis; o item ativo acompanha a leitura **e o sumário rola sozinho para mantê-lo à vista**. Títulos longos (muitos vêm em caixa alta) mostram no máximo 2 linhas com reticências, e o texto inteiro vai no tooltip. |
| **Normas CPC** (sidebar) | Lista rápida colapsável; abre sozinha na norma atual. |
| **Aparência** | Botão redondo que mostra o tema em uso (sol no claro, lua no escuro); o nome acessível informa a escolha ("Aparência: Automático"). Menu com Automático, Claro e Escuro, cada um com ícone e ✓ na opção ativa; operável por setas, Home/End e Esc, que devolve o foco ao botão. No celular some enquanto o menu lateral está aberto. |
| **Ocultar revogados** | Interruptor (`role="switch"`): desligado = trechos visíveis, ligado = trechos tachados (`<del>`) ocultos com um marcador discreto no lugar. Rótulo fixo "Ocultar revogados" + contagem. **Só aparece em páginas que têm trecho revogado** (hoje 20 de 215 normas). No desktop vive no sumário, sem borda; abaixo de 1280px vira uma pílula no topo do artigo e rola com a página. A preferência fica salva. |
| **Busca com a barra lateral recolhida** (desktop) | O botão de busca deixa de ocupar 264px e vira um botão redondo só com a lupa (o rótulo continua para leitores de tela, e `/` segue abrindo a busca). O botão de aparência encosta nele. No celular não se aplica: lá o Docsify usa `body.close` para "menu aberto". |
| **Menu lateral** (☰) | Botão redondo fixo no canto inferior esquerdo, criado pelo Docsify e restilizado como os outros controles flutuantes. Tem nome ("Menu lateral"), tooltip e `aria-expanded` que acompanha o estado real (no celular o Docsify inverte a lógica de `body.close`). |
| **Progresso de leitura** | Barra de 3px no topo; só em páginas mais longas que 1,5 tela. |
| **Voltar ao topo** | Aparece depois de 1,2 tela de rolagem; no desktop fica na coluna do sumário. |
| **Cartões da home** | Gradiente suave, borda coral no hover, elevação de 2px (desligada com `prefers-reduced-motion`). |

## Acessibilidade

- Contraste: texto 4,5:1; foco, bordas de campo e glifos 3:1. Verificado por `npm run contraste`.
- Foco: anel de 2px em `--focus` em todo elemento interativo; dentro de contêineres com overflow o anel vai para dentro.
- Movimento: `prefers-reduced-motion` zera transições e animações.
- Teclado: link “Pular para o conteúdo”, busca e menu de aparência completos por teclado.
- Estado nunca só por cor: o interruptor de revogados também muda a posição da bolinha; a opção de aparência ativa leva ✓.
- Toque: sem `hover`, as dicas de atalho de teclado somem.

## Como evoluir

Regras e validações: [`CONTRIBUTING.md`](CONTRIBUTING.md). Antes de publicar, teste claro, escuro e 390px de largura.

## Pendências de design

- Topo editorial padrão das normas (hoje só o CPC 51 tem), com status e vigência. Depende de metadados por norma.
- Estilos de impressão (a interface inteira hoje é impressa junto com o texto).
- Revisão visual do tema escuro da busca e dos cartões em telas pequenas.
