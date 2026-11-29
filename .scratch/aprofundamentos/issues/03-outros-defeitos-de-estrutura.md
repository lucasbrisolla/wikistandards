# 03: Alínea numerada, alínea emendada e tachado colado no mesmo padrão

**What to build:** os defeitos de estrutura que ainda têm detecção num lado (lint) e conserto no outro (passos de estrutura das ferramentas locais) passam a ter as duas metades juntas no repositório: alínea com número inventado pelo conversor ("3. (a)"), alínea emendada na anterior ("- (a) …; e (b) …") e parágrafo tachado colado a um item vizinho. Candidato 2. Fonte: revisão de arquitetura em `docs/arquitetura/revisao-de-arquitetura-2026-11-29.html`.

**Blocked by:** 01 (Item como lista ou título).

**Status:** ready-for-agent

- [ ] Cada um dos três defeitos tem achar + consertar num módulo do repositório; o passo correspondente das ferramentas só aplica o conserto.
- [ ] Alíneas romanas aninhadas e desdobramentos "(b1)" continuam com o comportamento atual (testes existentes passam pela interface nova).
- [ ] Teste de propriedade por defeito: consertado, o lint não acusa; consertar de novo não muda nada.
- [ ] Acervo concluído sem diff; `npm run check` passa; mutações pegas.
