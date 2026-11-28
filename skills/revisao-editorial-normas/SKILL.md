---
name: revisao-editorial-normas
description: Revisão editorial de uma norma em Markdown do `wikistandards` (`normas/**/*.md`) contra o PDF original. Use ao revisar, estruturar ou concluir uma norma (CPC, ICPC, NBC), ou ao registrar a conferência dela em `controle/revisoes.json`.
---

# Revisão editorial de normas

O PDF é a fonte de verdade. A revisão mexe na **estrutura** (cabeçalho, títulos, listas, tabelas, figuras, notas, quebras) e deixa as **palavras** como estão: cada palavra do texto normativo que precisar mudar entra numa lista e só muda com aprovação do usuário.

Trabalhe na raiz deste repositório, numa branch. As técnicas de cada tipo de defeito estão em [`referencia.md`](referencia.md); consulte a seção do defeito que for corrigir.

## Duas situações

- **Com as ferramentas do mantenedor** (existe `../wikistandards-tools`): você tem o verificador contra o PDF, o classificador de marcadores e as fotos. Siga todos os passos.
- **Sem elas**: siga os passos 1, 2, 4, 5, 6 e 9, conferindo o PDF à vista. No fim, deixe a norma fora de `revisados` e diga ao usuário que ela está pronta para a conferência do mantenedor; é ele quem registra e conclui.

## Passos

1. **Diagnóstico.** `node scripts/lint-normas.mjs <norma.md>`. Anote erros e avisos. Pronto quando você sabe cada regra que falha e em que linha.
2. **PDF.** Use o caminho que o usuário informar; com as ferramentas, o verificador acha o PDF pela convenção dele. Pronto quando o PDF certo está aberto (confira título e revisão no rodapé).
3. **Mapa contra o PDF** (com ferramentas). Em `../wikistandards-tools`:
   - `node verificar-fidelidade.mjs <norma.md>`: divergências por página, com reparos seguros sugeridos;
   - `node limpar-marcadores.mjs <norma.md>`: cada `<!-- image -->` classificado em logo ou figura;
   - `node conferir-tachados.mjs <norma.md>`: o texto tachado do PDF (detectado na imagem da página) contra os `<del>`, linha a linha; `--gravar` põe `<del>` nas linhas inteiras tachadas, o resto se confere à vista;
   - `node cabecalho.mjs <norma.md>`: o resumo do `standard-header` montado pela p.1 do PDF (`--gravar` troca o resumo; o código do título é só conferido);
   - `node historico.mjs <norma.md>`: cada versão da norma no git medida contra o PDF. O Markdown veio do Docling e depois passou por uma revisão automática que às vezes tirou texto; se a versão atual estiver abaixo da primeira em similaridade ou em palavras, parta da primeira.
   Pronto quando cada divergência sem explicação tem um destino: defeito de estrutura (passo 4), correção de palavra (passo 5) ou diferença aceitável (passo 7).
4. **Estrutura.** Comece pelo normalizador, que tira espaços duplicados e os logos indicados sem mudar palavra: `node scripts/normalizar.mjs <norma.md>` mostra o diff, `--gravar` grava. Depois corrija os defeitos de estrutura com as técnicas de [`referencia.md`](referencia.md). Prefira um script com uma trava por trecho (o texto esperado tem de estar lá) a edições soltas. Pronto quando o lint não tem erro e não sobra aviso de `paragrafo-cortado`, `alinea-emendada` ou `img-placeholder`.
5. **Palavras.** Mostre ao usuário a lista de correções de palavra (palavra partida, palavra perdida, linha perdida do sumário), cada uma com o trecho do PDF. Aplique só as aprovadas, conferindo quantas ocorrências espera achar. Pronto quando toda correção aplicada foi aprovada.
6. **Guarda.** `node scripts/guardar-palavras.mjs` compara com o último commit. Pronto quando toda mudança que ele aponta é uma correção aprovada ou um trecho que mudou de lugar de propósito.
7. **Divergências aceitas** (com ferramentas). Rode o verificador de novo. O que sobrar e for legítimo (título reordenado no cabeçalho, texto de figura que virou imagem, palavra que o próprio PDF quebra) vai em `divergencias_aceitas` de `controle/revisoes.json`, com o trecho de cada lado e o motivo: `node aceitar.mjs <norma.md> --pagina N --motivo "…"` mostra as aceitas com o texto exato que o verificador vê, e `--gravar` grava. Pronto quando o verificador mostra `Sem explicação: 0` e nenhuma aceita sem uso.
8. **Registro** (com ferramentas). `node conferir-tachados.mjs <norma.md>` sem nada a corrigir (o que sobrar foi visto no PDF). Acrescente a norma a `revisados` (e a contagem de `<del>` em `tachados`) e grave a proveniência: `node verificar-fidelidade.mjs <norma.md> --registrar`. Pronto quando o registro diz `0 sem explicação`.
9. **Conferência final.** `node scripts/gerar-lista-mestra.mjs`, `npm run check` e a leitura no site (servidor: skill `docsify`; com ferramentas, `npm run foto -- <rota> "trecho"` em `../wikistandards-tools`). Pronto quando o `check` passa, a norma aparece como `[x]` (com ferramentas) e os trechos editados foram vistos no site.

## Arquivos de controle

- `controle/revisoes.json` é o único arquivo de estado editado à mão: `revisados`, `tachados`, `excecoes_sumario`, `divergencias_aceitas`. A `proveniencia` é gravada pelo verificador.
- `LISTA-MESTRA-ESCOPO-EDITORIAL.md` é gerada pelo script: rode-o depois de mudar o estado.
- `CONTROLE-EDITORIAL.md` e `BACKLOG.md` mudam só quando o usuário pedir.

## Modelos

`normas/CPCs/CPC_00.md` (capítulos, tabelas com células mescladas, figura, notas de rodapé), `normas/CPCs/CPC_13.md` (norma curta) e `normas/CPCs/CPC_16.md` (cabeçalho). Em conflito entre modelo e PDF, vale o PDF.
