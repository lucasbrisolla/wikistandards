# 07: Sublinhado das Revisões e cabeçalho pelo mesmo adapter de PDF

**What to build:** a leitura das marcas dos documentos de Revisão (sublinhado e tachado) e a montagem do resumo do cabeçalho da norma passam a usar o adapter de PDF do ticket 06, sem acesso próprio ao poppler. A leitura de sublinhado ganha testes com fixture. Candidato 5. Fonte: revisão de arquitetura em `docs/arquitetura/revisao-de-arquitetura-2026-11-29.html`.

**Blocked by:** 06 (Port de PDF e detecção de tachado testável sem PDF).

**Status:** ready-for-agent

- [ ] Nenhuma ferramenta chama o poppler fora do adapter.
- [ ] Testes da leitura de sublinhado com fixture (sublinhado, tachado, borda de tabela rejeitada).
- [ ] A leitura das Revisões 26, 28 e 29 dá o mesmo resultado de antes; a auditoria das normas incorporadas continua passando.
- [ ] Mutações pegas.
