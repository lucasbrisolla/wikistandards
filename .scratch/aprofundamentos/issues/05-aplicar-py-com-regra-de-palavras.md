# 05: Biblioteca Python de aplicação de Revisão com a mesma regra de palavras

**What to build:** um conjunto de exemplos compartilhado no repositório (textos e as palavras esperadas, incluindo números com separador, símbolos e Markdown) passa a ser a referência da regra de palavras: os testes em JS e os da biblioteca Python de aplicação de Revisão precisam passar por ele. Se portar a regra para Python não for simples, a biblioteca chama a regra do repositório pelo Node. A comparação de trechos da biblioteca passa a concordar com o verificador de fidelidade. Candidato 4. Fonte: revisão de arquitetura em `docs/arquitetura/revisao-de-arquitetura-2026-11-29.html`.

**Blocked by:** 04 (Auditoria das Revisões pela regra de palavras).

**Status:** resolved

- [x] Conjunto de exemplos no repositório, lido pelos testes da regra de palavras em JS.
- [x] Os testes Python passam pelo mesmo conjunto (porte ou chamada ao Node; decisão anotada no ticket).
- [x] Nenhuma dependência nova no repositório; mutações pegas.

## Comments

Resolvido em 29/11/2026. Conjunto de exemplos `scripts/lib/palavras.exemplos.json` (18 casos: números com separador, "%", "$", hífen opcional, ligadura, "nº", Markdown, tabela, `<del>`), lido pelo teste da regra no repositório e pelos testes Python. Decisão: chamar o Node em vez de portar a regra (uma segunda cópia seria mais uma deriva a manter); `aplicar.py` ganhou `palavras_de(textos)`, uma chamada ao Node para vários textos, e `dif` usa a regra do repositório. Nenhuma dependência nova. 2 mutações novas, pegas.
