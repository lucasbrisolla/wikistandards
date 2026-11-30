# 07: Sublinhado das Revisões e cabeçalho pelo mesmo adapter de PDF

**What to build:** a leitura das marcas dos documentos de Revisão (sublinhado e tachado) e a montagem do resumo do cabeçalho da norma passam a usar o adapter de PDF do ticket 06, sem acesso próprio ao poppler. A leitura de sublinhado ganha testes com fixture. Candidato 5. Fonte: revisão de arquitetura em `docs/arquitetura/revisao-de-arquitetura-2026-11-29.html`.

**Blocked by:** 06 (Port de PDF e detecção de tachado testável sem PDF).

**Status:** resolved

- [x] Nenhuma ferramenta chama o poppler fora do adapter.
- [x] Testes da leitura de sublinhado com fixture (sublinhado, tachado, borda de tabela rejeitada).
- [x] A leitura das Revisões 26, 28 e 29 dá o mesmo resultado de antes; a auditoria das normas incorporadas continua passando.
- [x] Mutações pegas.

## Comments

Resolvido em 29/11/2026 (ferramentas locais). `marcas-revisao`: leitura das marcas virou `marcasDasPaginas(paginas, { tudo })`, pura sobre o port de PDF; `marcasDaRevisao` só liga `abrirPdf` a ela; `marcar` recebe caixas já em pixels (a escala saiu daqui). `cabecalho`: texto da primeira página por `extrairPaginas(pdf, { de: 1, ate: 1 })` (o adapter ganhou a faixa de páginas). Só o `poppler.mjs` chama o poppler. Testes da leitura com páginas montadas (sublinhado, tachado, borda de tabela rejeitada, tachado vence) e da faixa de páginas com PDF real de duas páginas; montador `imagemComRetangulos` no `repo-falso.mjs`. Acervo: leitura das Revisões 26, 28 e 29 idêntica byte a byte (116, 3.120 e 914 linhas); auditoria das 33 incorporadas passa; cabeçalho do CPC 29 confere. 5 mutações novas (1 sobreviveu e ganhou teste), 55/55.
