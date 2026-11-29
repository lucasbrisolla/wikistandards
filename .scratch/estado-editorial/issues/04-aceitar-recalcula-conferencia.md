# 04: Aceitar divergência já recalcula a conferência

**What to build:** aceitar divergências com gravação registra as divergências aceitas e, na mesma operação, a conferência recalculada (contagens e impressão digital do Markdown). Não é mais preciso rodar o verificador com registro em seguida, e o lint não acusa conferência velha depois de aceitar. Ver a spec, história 8.

**Blocked by:** 02 (Conferência com impressão digital do Markdown).

**Status:** ready-for-agent

- [ ] Uma operação do estado editorial grava aceitas + conferência recalculada juntas (tudo ou nada).
- [ ] A ferramenta de aceitar usa essa operação; a saída informa a contagem nova de sem explicação.
- [ ] Teste: norma com divergência sem explicação; aceitar com gravação; o lint fica limpo sem outro comando.
- [ ] Mutação que grava só as aceitas (sem recalcular) é pega.
