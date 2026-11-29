# 07: Comando de linha do estado e incorporar Revisão com trava

**What to build:** um comando de linha do estado editorial com subcomandos para as operações (marcar revisada, registrar tachados, incorporar Revisão, consultar conferência velha), para os scripts Python de aplicação de Revisão e uso à mão. Incorporar uma Revisão numa norma é recusado quando a conferência dela está velha. A biblioteca Python de aplicação de Revisão passa a gravar o controle por esse comando. A documentação (CONTRIBUTING, seção das Revisões, e a skill de revisão editorial) descreve o ciclo "mudou o texto, reconfira". Ver a spec, histórias 16, 17, 19, 26–29.

**Blocked by:** 02 (Conferência com impressão digital do Markdown).

**Status:** resolved

- [x] Comando de linha com os subcomandos; erros com código de saída diferente de zero e mensagem clara.
- [x] Incorporar Revisão recusa conferência velha e aceita conferência em dia; grava o registro de Revisões no formato canônico.
- [x] A biblioteca Python de aplicação de Revisão usa o comando em vez de gravar JSON.
- [x] CONTRIBUTING e a skill de revisão editorial descrevem o ciclo; nenhuma dependência nova no repositório.
- [x] Um teste por subcomando em repositório temporário; mutação na trava de incorporar é pega.

## Comments

Resolvido em 29/11/2026. Estado editorial: `conferenciaVelha(norma)` e `incorporarRevisao(numero, norma)` (recusa conferência velha ou sem impressão; norma nunca conferida pode incorporar; recusa Revisão inexistente ou norma que ela não altera; grava o registro de Revisões no formato atual, conferido idêntico). Comando de linha `scripts/estado.mjs` (marcar-revisada, registrar-tachados [n], incorporar-revisao, conferencia-velha; `--raiz` para testes; saída 0/1/2). `aplicar.py` (ferramentas) grava o controle só pelo comando: `gravar(True)` registra os tachados das normas alteradas e `incorporar(numero, arq)` levanta RuntimeError se recusado. Documentação: CONTRIBUTING (ciclo "mudou o texto, reconfira"), skill de revisão editorial e o `_leia` do registro de Revisões. Testes: 5 do estado, 5 do comando, 4 Python; 11 mutações novas (conjunto novo `aplicar.json`), todas pegas. No acervo: `conferencia-velha` → 52 em dia.
