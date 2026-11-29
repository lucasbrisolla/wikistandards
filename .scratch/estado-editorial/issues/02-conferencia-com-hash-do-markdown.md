# 02: Conferência com impressão digital do Markdown e regra "conferência velha"

**What to build:** registrar a conferência de uma norma (pelo verificador de fidelidade com registro) passa a guardar também a impressão digital (sha256 do arquivo inteiro) do Markdown conferido. O lint compara essa impressão com o arquivo atual: diferente é "conferência velha", erro em norma concluída e aviso nas outras, com a mensagem dizendo qual norma e qual comando reconfere. Registro ainda sem impressão gera só aviso (a migração é o ticket 03). `npm run resumo` conta as concluídas com conferência velha. Ver a spec, histórias 1–7, 20, 24, 25.

**Blocked by:** 01 (Estado editorial: um dono para o controle).

**Status:** ready-for-agent

- [ ] A operação de registrar conferência recebe e grava a impressão digital do Markdown; normas "sem fonte" também a recebem.
- [ ] O verificador de fidelidade com registro entrega essa impressão ao registrar.
- [ ] Regra de lint nova: impressão registrada ≠ arquivo atual → erro em norma concluída, aviso nas demais; impressão ausente → aviso (por enquanto).
- [ ] A mensagem nomeia a norma e o comando para reconferir; o lint continua sem ler PDF.
- [ ] `npm run resumo` mostra quantas concluídas estão com conferência velha.
- [ ] Teste de ponta a ponta em repositório temporário: registrar, editar o Markdown, lint acusa; registrar de novo, lint limpa. Mutações para a regra nova são pegas.
