# 06: Concluir sem raspar texto impresso

**What to build:** concluir uma norma encadeia marcar revisada, registrar conferência, registrar tachados e regenerar a lista-mestra pelas operações do estado editorial e lê os valores de retorno, sem rodar outros comandos e procurar o resultado no texto que eles imprimem. A mensagem final para quem roda continua equivalente à de hoje. Ver a spec, história 10.

**Blocked by:** 02 (Conferência com impressão digital do Markdown), 05 (Conferir tachados grava pela operação).

**Status:** resolved

- [x] Concluir não usa mais leitura de texto impresso de outros comandos.
- [x] Concluir de uma norma com divergência sem explicação falha com mensagem clara, sem marcar revisada pela metade.
- [x] Teste do fluxo inteiro de concluir com conferência simulada em repositório temporário (hoje só o ajudante puro é testado).

## Comments

Resolvido em 29/11/2026. `concluirNorma({ arquivo, norma, estado, medir })`: mede, conta os `<del>`, roda o lint num estado simulado (a norma como se já estivesse concluída) e só então grava pelas operações; recusando, devolve os problemas e não grava nada. Nenhum comando filho tem a saída lida (só a lista-mestra continua sendo gerada pelo script, com a saída ignorada). Ferramentas: `repo.mjs` passa a exportar `lintar` e `impressaoDoTexto`. Testes com medição simulada em repositório temporário (4); 4 mutações novas, todas pegas. No acervo: CPC 29 concluído de novo sem mudar nada; CPC 28 (cru) recusado com a lista do que falta, nada gravado.
