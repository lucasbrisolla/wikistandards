# 02: Item colado no parágrafo de cima: detectar e consertar no mesmo módulo

**What to build:** o defeito "item colado" (item logo abaixo de outra linha de texto, que vira o mesmo parágrafo) ganha o mesmo formato do ticket 01: achar e consertar (linha em branco antes do item) no mesmo módulo, incluindo a exceção da lista numerada ("6." abaixo de "5." ou de alínea fica, porque o Markdown já mostra certo). As ferramentas locais deixam de ter cópia da regra. Candidato 2. Fonte: revisão de arquitetura em `docs/arquitetura/revisao-de-arquitetura-2026-11-29.html`.

**Blocked by:** 01 (Item como lista ou título).

**Status:** ready-for-agent

- [ ] Detector e conserto no mesmo módulo, pela gramática de rótulos do ticket 01.
- [ ] A exceção da lista numerada vale igual nos dois lados (teste com "5."/"6.", alínea/"8." e "5C."/"6.").
- [ ] Teste de propriedade: depois do conserto, o lint não acusa item colado; consertar de novo não muda nada.
- [ ] Acervo concluído sem diff; `npm run check` passa; mutações pegas.
