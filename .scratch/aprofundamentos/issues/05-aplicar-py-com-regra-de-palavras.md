# 05: Biblioteca Python de aplicação de Revisão com a mesma regra de palavras

**What to build:** um conjunto de exemplos compartilhado no repositório (textos e as palavras esperadas, incluindo números com separador, símbolos e Markdown) passa a ser a referência da regra de palavras: os testes em JS e os da biblioteca Python de aplicação de Revisão precisam passar por ele. Se portar a regra para Python não for simples, a biblioteca chama a regra do repositório pelo Node. A comparação de trechos da biblioteca passa a concordar com o verificador de fidelidade. Candidato 4. Fonte: revisão de arquitetura em `docs/arquitetura/revisao-de-arquitetura-2026-11-29.html`.

**Blocked by:** 04 (Auditoria das Revisões pela regra de palavras).

**Status:** ready-for-agent

- [ ] Conjunto de exemplos no repositório, lido pelos testes da regra de palavras em JS.
- [ ] Os testes Python passam pelo mesmo conjunto (porte ou chamada ao Node; decisão anotada no ticket).
- [ ] Nenhuma dependência nova no repositório; mutações pegas.
