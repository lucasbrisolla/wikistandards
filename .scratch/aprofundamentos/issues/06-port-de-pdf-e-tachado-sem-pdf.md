# 06: Port de PDF e detecção de tachado testável sem PDF

**What to build:** o acesso ao poppler passa a ter um único adapter, que devolve as páginas de um PDF com as palavras posicionadas e a imagem da página em tons de cinza (com a convenção de resolução num lugar só). Um segundo adapter, para testes, devolve o mesmo a partir de fixtures em disco. A detecção de texto tachado e a lista de palavras do PDF com a marca de tachado viram funções puras sobre o que o adapter devolve, testadas com fixture, sem PDF real. A mensagem clara de "poppler não instalado" vale para todo acesso. Candidato 5. Fonte: revisão de arquitetura em `docs/arquitetura/revisao-de-arquitetura-2026-11-29.html`.

**Blocked by:** None (can start immediately).

**Status:** ready-for-agent

- [ ] Um adapter real (poppler) e um de fixture, com a mesma interface; nenhuma chamada direta ao poppler na detecção de tachado.
- [ ] Testes da detecção de tachado com fixture (linha tachada, palavra sublinhada, borda de tabela) sem PDF.
- [ ] Conferência de tachados no acervo real dá o mesmo resultado de antes nas normas concluídas.
- [ ] Mutações pegas.
