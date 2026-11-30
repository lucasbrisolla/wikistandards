# 06: Port de PDF e detecção de tachado testável sem PDF

**What to build:** o acesso ao poppler passa a ter um único adapter, que devolve as páginas de um PDF com as palavras posicionadas e a imagem da página em tons de cinza (com a convenção de resolução num lugar só). Um segundo adapter, para testes, devolve o mesmo a partir de fixtures em disco. A detecção de texto tachado e a lista de palavras do PDF com a marca de tachado viram funções puras sobre o que o adapter devolve, testadas com fixture, sem PDF real. A mensagem clara de "poppler não instalado" vale para todo acesso. Candidato 5. Fonte: revisão de arquitetura em `docs/arquitetura/revisao-de-arquitetura-2026-11-29.html`.

**Blocked by:** None (can start immediately).

**Status:** resolved

- [x] Um adapter real (poppler) e um de fixture, com a mesma interface; nenhuma chamada direta ao poppler na detecção de tachado.
- [x] Testes da detecção de tachado com fixture (linha tachada, palavra sublinhada, borda de tabela) sem PDF.
- [x] Conferência de tachados no acervo real dá o mesmo resultado de antes nas normas concluídas.
- [x] Mutações pegas.

## Comments

Resolvido em 29/11/2026 (ferramentas locais). Port de PDF = páginas `{ numero, linhas (caixas em pixels), imagem() }`. Adapter real: `abrirPdf` no `poppler.mjs`, que agora guarda também `lerBbox`/`lerPgm`, a conversão pontos→pixels e o erro claro de poppler ausente; adapter de teste: páginas montadas à mão. Detecção pura: `tachadosDasPaginas` e `palavrasDasPaginas`; `acharTachados`/`acharPalavrasDoPdf` só ligam as duas pontas. Testes sem PDF (páginas montadas) e com PDF mínimo real de uma e de duas páginas, com risco desenhado (`pdfMinimo`/`pdfPaginas` em `repo-falso.mjs`). Conferência no acervo: palavras, tachadas e linhas tachadas idênticas byte a byte, antes e depois, nas 35 concluídas com PDF. 7 mutações novas (2 sobreviveram e ganharam o teste de duas páginas), 50/50. Ainda chamam o poppler por conta própria: `marcas-revisao` e `cabecalho` (ticket 07).
