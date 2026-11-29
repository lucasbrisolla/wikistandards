# 02: Conferência com impressão digital do Markdown e regra "conferência velha"

**What to build:** registrar a conferência de uma norma (pelo verificador de fidelidade com registro) passa a guardar também a impressão digital (sha256 do arquivo inteiro) do Markdown conferido. O lint compara essa impressão com o arquivo atual: diferente é "conferência velha", erro em norma concluída e aviso nas outras, com a mensagem dizendo qual norma e qual comando reconfere. Registro ainda sem impressão gera só aviso (a migração é o ticket 03). `npm run resumo` conta as concluídas com conferência velha. Ver a spec, histórias 1–7, 20, 24, 25.

**Blocked by:** 01 (Estado editorial: um dono para o controle).

**Status:** resolved

- [x] A operação de registrar conferência recebe e grava a impressão digital do Markdown; normas "sem fonte" também a recebem.
- [x] O verificador de fidelidade com registro entrega essa impressão ao registrar.
- [x] Regra de lint nova: impressão registrada ≠ arquivo atual → erro em norma concluída, aviso nas demais; impressão ausente → aviso (por enquanto).
- [x] A mensagem nomeia a norma e o comando para reconferir; o lint continua sem ler PDF.
- [x] `npm run resumo` mostra quantas concluídas estão com conferência velha.
- [x] Teste de ponta a ponta em repositório temporário: registrar, editar o Markdown, lint acusa; registrar de novo, lint limpa. Mutações para a regra nova são pegas.

## Comments

Resolvido em 29/11/2026. Mudança de desenho em relação à spec: a impressão do Markdown fica numa seção própria do controle (`texto_conferido`), porque o registro "sem fonte" é só um texto e não tem onde guardá-la; e quem calcula a impressão é a própria operação de registrar conferência (lê a norma na hora de gravar), então quem chama não pode passá-la errada e o verificador de fidelidade não precisou mudar. Lint: `conferencia-velha` (defeito: erro em revisada, aviso nas demais) e `conferencia-sem-impressao` (aviso, até o ticket 03). O resumo do lint conta as concluídas com conferência velha. 6 mutações novas, todas pegas.
