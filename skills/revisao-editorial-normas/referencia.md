# Técnicas de estrutura

Cada seção é um defeito que o conversor de PDF deixa, com a correção que preserva as palavras. "Palavras" aqui é a regra única de `scripts/lib/palavras.mjs`: marcação Markdown, tags HTML, imagens e espaços não contam; maiúsculas não importam; acentos importam.

## Norma crua do Docling

As normas que nunca passaram por revisão são a extração do Docling, com os mesmos defeitos em toda parte. Na ordem que funcionou (os passos marcados com `estruturar` têm `--passo` na ferramenta local):

1. logos (`limpar-marcadores.mjs`) e blocos Termos de uso/Notice (`estruturar --passo termos`);
2. cabeçalho padrão (resumo de `cabecalho.mjs`);
3. sumário partido em várias tabelas (`sumario`); entrada do sumário sem título igual no corpo, por diferença do próprio PDF, vai em `excecoes_sumario`;
4. níveis de título pelo sumário do PDF (maiúsculas `##`, minúsculas `###`, recuadas `####`); subtítulo que está como texto simples vira título; título falso (fragmento de frase, item, rótulo como "Exemplo") volta a ser texto;
5. alíneas "3. (a)" e romanas aninhadas (`alineas`); itens "- B1." e números inventados ("6. 2A.") e itens de letra colados (`itens`);
6. notas de rodapé: texto com `<sup>N</sup>` (`notas --notas …`) e chamada colada à palavra; parágrafos partidos, com as notas para depois (`cortados`);
7. tachados (`conferir-tachados.mjs --gravar`, depois `estruturar --passo tachados`);
8. tabelas que o conversor desmontou: refaça pela imagem da página (lançamentos com uma linha por conta e a data em `rowspan`; cabeçalho mesclado em `colspan`); `tabelas.mjs` mostra o que sobra na conta de cada tabela.

## Cabeçalho

Use o bloco padrão:

```html
<div class="standard-header">
  <h1 class="standard-title">CPC 00 (R2) · Estrutura Conceitual para Relatório Financeiro</h1>
  <p class="standard-summary">Comitê de Pronunciamentos Contábeis · Pronunciamento Técnico · Correlação …</p>
</div>
```

O título do PDF fica reordenado; o verificador reconhece a mudança de lugar.

## Hierarquia de títulos

O sumário do PDF dá os níveis: entrada em maiúsculas = seção (`##` ou `###`), em minúsculas = subseção (um nível abaixo). Quando o título do capítulo só existe na primeira linha do sumário do capítulo, tire essa linha da tabela e faça dela o `##` do capítulo, logo antes do sumário. Redação diferente entre sumário e corpo **na própria fonte** vai em `excecoes_sumario`.

## Sumário partido na quebra de página

O conversor parte uma tabela longa em várias, e a primeira linha de cada pedaço vira cabeçalho. Junte os pedaços numa tabela só (a "linha de cabeçalho" do pedaço volta a ser linha comum). Linha do sumário que sumiu na quebra se repõe do PDF, como correção de palavra (aprovação).

## Parágrafo cortado (aviso `paragrafo-cortado`)

A quebra de página partiu o parágrafo: uma linha termina sem pontuação e o texto continua, em minúscula, depois de uma linha em branco. Emende as duas partes. Se houver notas de rodapé ou um marcador de imagem no meio, emende o texto e ponha as notas logo depois do parágrafo (ou depois da lista, se o corte foi entre alíneas). Alínea nova (`- (b) …`) nunca é continuação.

**Continuação em maiúscula** (aviso `paragrafo-cortado-maiuscula`): a linha longa termina no meio da frase e o parágrafo seguinte começa em maiúscula ("…de acordo com o Pronunciamento Técnico" / "CPC 18 - …"). Confira no PDF: se for o mesmo parágrafo, emende (com ferramentas, `node estruturar.mjs <norma.md> --passo emendar` lista os candidatos e `--linhas N,M` emenda os confirmados); se a linha de cima for um título em texto simples, marque-a com `#`.

## Alínea emendada (aviso `alinea-emendada`)

`- (a) …; e (b) …` numa linha só: separe a alínea seguinte em linha própria (`- (b) …`); `estruturar --passo emendadas` faz isso.

## Item fora do lugar (avisos `item-em-lista` e `item-colado`)

Item é parágrafo próprio, nunca lista nem título: `- 46A. …` e `### 70K. …` perdem o marcador (título numerado de verdade, como `## 1. hedge…` do CPC 14, fica). Item colado na linha de cima vira o mesmo parágrafo: separe com uma linha em branco. A exceção é item só de número (`6.`) abaixo de `5.` ou de alínea, que o Markdown já mostra como lista numerada. `estruturar --passo itens` faz as duas coisas. A gramática dos rótulos e o achar/consertar de cada defeito de item moram em `scripts/lib/itens.mjs`: o lint e o passo usam o mesmo código.

## Alíneas numeradas (erro `alinea-quebrada`)

`3. (a)` vira `- (a)`. O número veio do conversor; o verificador confirma que ele não existe no PDF. Os defeitos de alínea (numerada, emendada) moram em `scripts/lib/alineas.mjs`, com achar e consertar juntos; o tachado colado, em `scripts/lib/itens.mjs`.

## Tachados (texto revogado)

O PDF mantém a versão revogada riscada, logo antes da nova. No Markdown ela fica em `<del>`, nunca como texto em vigor: `- <del>(b) texto antigo;</del>` na alínea, `<del>44. texto antigo.</del>` no item (o número vai junto, para não virar item da lista), `## <del>Título antigo</del>` no título. A nota "(Alterado pela Revisão CPC N)" fica do mesmo lado que o PDF a põe: dentro do `<del>` se ela também é riscada (é a nota da versão antiga), fora se não é. Linha tachada seguida de item numerado ou de alínea leva uma linha em branco entre as duas (aviso `tachado-colado`).

Cópias quase iguais (antiga e nova) enganam o olho; a conferência por ferramenta liga cada palavra à do PDF. O próprio PDF às vezes falha no risco (uma palavra sem traço no meio da alínea, o traço que para na última linha): o `<del>` vai no trecho revogado inteiro.

## Notas de rodapé

Chamada no texto: `palavra<sup>1</sup>`, colada à palavra. Texto da nota: parágrafo próprio começando com `<sup>1</sup> `, na ordem do PDF, no lugar em que a página terminava (ou logo depois do parágrafo que a quebra partiu). Número de nota solto em outro lugar volta para antes da nota dele.

## Tabelas

Tabela simples fica em Markdown. Tabela com célula mesclada (linha de título que ocupa a largura toda, célula que cobre várias linhas) vira HTML, sem linhas em branco dentro:

```html
<table>
<tr><th colspan="5">Balanço patrimonial</th></tr>
<tr><td rowspan="2">Reivindicação</td><td>Passivo</td><td>…</td></tr>
</table>
```

Várias partes numa célula: `<br><br>`. Chamada de nota de tabela: `<sup>(a)</sup>`; as notas vão numa lista logo depois da tabela. A tabela partida na quebra de página vira uma só. O verificador aceita a ordem de leitura diferente quando as palavras da tabela batem exatamente com as do PDF; que cada valor está na coluna certa se confere à vista, contra a página do PDF.

## Figuras

Marcador `<!-- image -->` classificado como logo: sai. Como figura: a imagem volta.

- Figura embutida (`pdfimages -list` mostra a imagem): extraia com `pdfimages -png -f N -l N`; é o original, sem ganho em renderizar maior.
- Figura vetorial (o PDF não tem imagem): recorte a página renderizada com `pdftoppm -r 200 -x -y -W -H` (coordenadas do PDF em pontos × 200/72). Figura partida entre páginas: recorte cada pedaço e junte com `magick a.png b.png -append`; rodapé ou número de página no meio sai com `magick … -fill white -draw "rectangle x0,y0 x1,y1"`.

Salve em `assets/<norma>-<item ou número>-<tipo>.png` (ex.: `cpc-02-a1-fluxograma.png`, `cpc-00-diagrama-5-1.png`), na ordem do PDF, com texto alternativo que descreve a figura inteira. O texto da figura que estava no PDF vira divergência aceita.

## Palavras partidas e perdidas

`r ecurso`, `n o 449/08`, `1 o de janeiro`, palavra que sumiu numa linha de tabela: todas são correções de palavra. Liste com o trecho do PDF e aplique só depois da aprovação. O verificador sugere o reparo quando o próprio PDF prova a forma certa ("reparo seguro").

## Divergências aceitas

Em `controle/revisoes.json`:

```json
"divergencias_aceitas": {
  "normas/CPCs/CPC_00.md": [
    { "pdf": "Reconheciment o", "markdown": "Reconhecimento", "motivo": "o PDF quebra a palavra dentro da célula" }
  ]
}
```

Cada aceita casa pelas palavras exatas dos dois lados (um deles pode ser vazio) e vale uma vez; dentro de tabela HTML, vale como equivalência quantas vezes as palavras aparecerem. Aceita que deixou de casar aparece no relatório: tire-a do registro.
