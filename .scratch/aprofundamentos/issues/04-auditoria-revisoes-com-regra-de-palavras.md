# 04: Auditoria das Revisões pela regra de palavras do repositório

**What to build:** a auditoria das Revisões do CPC (conferir se todo sublinhado entrou no texto em vigor e nenhum tachado ficou) deixa de ter tokenizador próprio e passa a usar a regra única de palavras do repositório, preservando a marca de cada palavra (sublinhada, tachada, sem marca) e a página. Números com separador ("1.000,50") e símbolos ("10%", "R$") passam a ser lidos como o verificador de fidelidade lê. Candidato 4. Fonte: revisão de arquitetura em `docs/arquitetura/revisao-de-arquitetura-2026-11-29.html`.

**Blocked by:** None (can start immediately).

**Status:** ready-for-agent

- [ ] A auditoria usa a regra de palavras do repositório (nenhuma expressão de palavra própria).
- [ ] Teste com trecho sublinhado contendo "1.000,50" e "10%" que o texto em vigor tem: não acusa falta; sem ele: acusa.
- [ ] A auditoria continua passando nas normas com Revisão incorporada e continua pegando o caso real do lote 1 da ICPC 01 (referência à ICPC 17 faltando).
- [ ] Mutações pegas.
