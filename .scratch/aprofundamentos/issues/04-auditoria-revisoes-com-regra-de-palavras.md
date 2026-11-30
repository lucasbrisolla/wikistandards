# 04: Auditoria das Revisões pela regra de palavras do repositório

**What to build:** a auditoria das Revisões do CPC (conferir se todo sublinhado entrou no texto em vigor e nenhum tachado ficou) deixa de ter tokenizador próprio e passa a usar a regra única de palavras do repositório, preservando a marca de cada palavra (sublinhada, tachada, sem marca) e a página. Números com separador ("1.000,50") e símbolos ("10%", "R$") passam a ser lidos como o verificador de fidelidade lê. Candidato 4. Fonte: revisão de arquitetura em `docs/arquitetura/revisao-de-arquitetura-2026-11-29.html`.

**Blocked by:** None (can start immediately).

**Status:** resolved

- [x] A auditoria usa a regra de palavras do repositório (nenhuma expressão de palavra própria).
- [x] Teste com trecho sublinhado contendo "1.000,50" e "10%" que o texto em vigor tem: não acusa falta; sem ele: acusa.
- [x] A auditoria continua passando nas normas com Revisão incorporada e continua pegando o caso real do lote 1 da ICPC 01 (referência à ICPC 17 faltando).
- [x] Mutações pegas.

## Comments

Resolvido em 29/11/2026. A auditoria das Revisões (ferramentas locais) usa `palavrasDe` do repositório no lugar do tokenizador próprio, tanto nas palavras marcadas do documento (cada fragmento mantém marca e página) quanto no texto em vigor. Teste novo: com "10%" e "R$ 1.000,50" sublinhados, o texto em vigor sem o "%" ou com o número partido é acusado (o tokenizador antigo deixava passar). Auditoria completa: as 33 normas com Revisão incorporada passam; a versão do lote 1 da ICPC 01 continua acusada (falta a referência à ICPC 17). Mutação "volta ao tokenizador próprio" pega.
