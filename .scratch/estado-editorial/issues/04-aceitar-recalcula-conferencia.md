# 04: Aceitar divergência já recalcula a conferência

**What to build:** aceitar divergências com gravação registra as divergências aceitas e, na mesma operação, a conferência recalculada (contagens e impressão digital do Markdown). Não é mais preciso rodar o verificador com registro em seguida, e o lint não acusa conferência velha depois de aceitar. Ver a spec, história 8.

**Blocked by:** 02 (Conferência com impressão digital do Markdown).

**Status:** resolved

- [x] Uma operação do estado editorial grava aceitas + conferência recalculada juntas (tudo ou nada).
- [x] A ferramenta de aceitar usa essa operação; a saída informa a contagem nova de sem explicação.
- [x] Teste: norma com divergência sem explicação; aceitar com gravação; o lint fica limpo sem outro comando.
- [x] Mutação que grava só as aceitas (sem recalcular) é pega.

## Comments

Resolvido em 29/11/2026. `aceitarDivergencias(norma, lista, conferencia?)`: com a conferência, valida as duas coisas antes e grava na mesma escrita (inválida → nada é gravado). Ferramentas: módulo novo `conferencia.mjs` (`medirConferencia`, `arquivoDoPdf`), usado por `verificar-fidelidade --registrar` e `aceitar --gravar`, que agora refaz a conferência já contando as novas aceitas. Teste de ponta a ponta num repositório temporário com PDF mínimo: aceitar → 0 sem explicação, lint sem conferência velha. 4 mutações novas, todas pegas; uma antiga atualizada (recuo).
