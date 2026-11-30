# 03: Alínea numerada, alínea emendada e tachado colado no mesmo padrão

**What to build:** os defeitos de estrutura que ainda têm detecção num lado (lint) e conserto no outro (passos de estrutura das ferramentas locais) passam a ter as duas metades juntas no repositório: alínea com número inventado pelo conversor ("3. (a)"), alínea emendada na anterior ("- (a) …; e (b) …") e parágrafo tachado colado a um item vizinho. Candidato 2. Fonte: revisão de arquitetura em `docs/arquitetura/revisao-de-arquitetura-2026-11-29.html`.

**Blocked by:** 01 (Item como lista ou título).

**Status:** resolved

- [x] Cada um dos três defeitos tem achar + consertar num módulo do repositório; o passo correspondente das ferramentas só aplica o conserto.
- [x] Alíneas romanas aninhadas e desdobramentos "(b1)" continuam com o comportamento atual (testes existentes passam pela interface nova).
- [x] Teste de propriedade por defeito: consertado, o lint não acusa; consertar de novo não muda nada.
- [x] Acervo concluído sem diff; `npm run check` passa; mutações pegas.

## Comments

Resolvido em 29/11/2026. Módulo novo `scripts/lib/alineas.mjs` (uma classificação de alíneas, letra ou romana, para todos): `alineaNumerada` (achar unificado com o conserto, agora inclui "(b1)"; o conserto muda só as linhas acusadas), `alineaEmendada` (conserto novo: separa "- (a) …; e (b) …", também em cadeia) e `romanaSemRecuo`. `tachadoColado` em `itens.mjs`, com o conserto restrito aos dois casos que o lint acusa (o passo antigo separava também alínea tachada em lista, o que quebraria a ICPC 22). Lint (`alinea-quebrada`, `alinea-emendada`, `tachado-colado`) e passos (`alineas`, `tachados`, novo `emendadas`) usam os módulos.

Decisão pendente do usuário: `romanaSemRecuo` ("- (i)" no nível da alínea de letra) não é regra do lint; 15 concluídas têm 181 romanas assim. O passo `alineas` ainda as recua (comportamento de antes), então rodá-lo numa concluída muda essas linhas. Os defeitos do ticket não mudam nenhuma concluída.

Testes com propriedade por defeito; 15 mutações novas nos módulos e 3 nos passos (antigas migradas): 82/82 no lint, 42/42 nas ferramentas.
