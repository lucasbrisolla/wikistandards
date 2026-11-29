# 01: Item como lista ou título: detectar e consertar no mesmo módulo

**What to build:** a gramática de rótulos de item (item de letra "B24.", item com letra "33B.", item numerado "6.", item sem ponto "60M") passa a existir num lugar só do repositório, e o defeito "item como lista ou título" vira um módulo com as duas metades: achar as linhas e reescrevê-las. O lint usa a metade que acha; o passo de estrutura das ferramentas locais usa a que conserta, sem cópia da regra. A deriva atual some: título de nível 5 ou 6 com rótulo de item ("##### 70K.") passa a ser consertado, não só acusado. Candidato 2. Fonte: revisão de arquitetura em `docs/arquitetura/revisao-de-arquitetura-2026-11-29.html`.

**Blocked by:** None (can start immediately).

**Status:** ready-for-agent

- [ ] Uma só gramática de rótulos no repositório; o lint e o passo de estrutura a usam (nenhuma expressão de rótulo duplicada nas ferramentas).
- [ ] O conserto cobre exatamente o que o lint acusa: lista com rótulo de item, título com rótulo de letra e título numerado terminado em dois-pontos, em qualquer nível de título que o lint aceita; título numerado de verdade ("## 1. hedge…") não é tocado.
- [ ] Teste de propriedade: para os casos de teste do defeito, lintar o texto consertado não acusa mais o defeito; consertar duas vezes dá o mesmo resultado.
- [ ] Nenhuma norma concluída muda (rodar o conserto no acervo concluído dá diff vazio); `npm run check` passa; mutações novas pegas.
