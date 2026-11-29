# 07: Comando de linha do estado e incorporar Revisão com trava

**What to build:** um comando de linha do estado editorial com subcomandos para as operações (marcar revisada, registrar tachados, incorporar Revisão, consultar conferência velha), para os scripts Python de aplicação de Revisão e uso à mão. Incorporar uma Revisão numa norma é recusado quando a conferência dela está velha. A biblioteca Python de aplicação de Revisão passa a gravar o controle por esse comando. A documentação (CONTRIBUTING, seção das Revisões, e a skill de revisão editorial) descreve o ciclo "mudou o texto, reconfira". Ver a spec, histórias 16, 17, 19, 26–29.

**Blocked by:** 02 (Conferência com impressão digital do Markdown).

**Status:** ready-for-agent

- [ ] Comando de linha com os subcomandos; erros com código de saída diferente de zero e mensagem clara.
- [ ] Incorporar Revisão recusa conferência velha e aceita conferência em dia; grava o registro de Revisões no formato canônico.
- [ ] A biblioteca Python de aplicação de Revisão usa o comando em vez de gravar JSON.
- [ ] CONTRIBUTING e a skill de revisão editorial descrevem o ciclo; nenhuma dependência nova no repositório.
- [ ] Um teste por subcomando em repositório temporário; mutação na trava de incorporar é pega.
