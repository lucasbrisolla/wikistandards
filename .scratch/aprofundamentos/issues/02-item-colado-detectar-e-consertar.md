# 02: Item colado no parágrafo de cima: detectar e consertar no mesmo módulo

**What to build:** o defeito "item colado" (item logo abaixo de outra linha de texto, que vira o mesmo parágrafo) ganha o mesmo formato do ticket 01: achar e consertar (linha em branco antes do item) no mesmo módulo, incluindo a exceção da lista numerada ("6." abaixo de "5." ou de alínea fica, porque o Markdown já mostra certo). As ferramentas locais deixam de ter cópia da regra. Candidato 2. Fonte: revisão de arquitetura em `docs/arquitetura/revisao-de-arquitetura-2026-11-29.html`.

**Blocked by:** 01 (Item como lista ou título).

**Status:** resolved

- [x] Detector e conserto no mesmo módulo, pela gramática de rótulos do ticket 01.
- [x] A exceção da lista numerada vale igual nos dois lados (teste com "5."/"6.", alínea/"8." e "5C."/"6.").
- [x] Teste de propriedade: depois do conserto, o lint não acusa item colado; consertar de novo não muda nada.
- [x] Acervo concluído sem diff; `npm run check` passa; mutações pegas.

## Comments

Resolvido em 29/11/2026. `itemColado` em `scripts/lib/itens.mjs`, sobre a lista de linhas (`achar` devolve os índices; `consertar` põe a linha em branco), com a exceção da lista numerada ("6." abaixo de "5." ou de alínea). O lint (regra `item-colado`) e o passo `itens` do `estruturar` usam o módulo; o passo ficou: conserto linha a linha (item em lista, número inventado) e depois `itemColado.consertar`. Testes com casos colados e separados e propriedade (consertado não é acusado; idempotente). Acervo: 52 concluídas sem mudança, sem aviso novo. 7 mutações novas no módulo (antigas migradas): 72/72 no lint, 42/42 nas ferramentas.
