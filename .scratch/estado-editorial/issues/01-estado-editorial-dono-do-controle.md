# 01: Estado editorial: um dono para o controle

**What to build:** o controle editorial passa a ter um único módulo dono no repositório, que lê (com padrões preenchidos e o registro de Revisões do CPC anexado) e grava (formato canônico, escrita atômica) o arquivo. O lint e todas as ferramentas que hoje leem ou gravam o controle por conta própria passam a usá-lo, por operações nomeadas (marcar revisada, aceitar divergências, registrar conferência, registrar tachados). O identificador "sem fonte" passa a existir só nesse módulo. Nenhum comportamento visível muda: é o prefactor que torna os outros tickets fáceis. Ver a spec: `.scratch/estado-editorial/spec.md` (Implementation Decisions: estado editorial, formato canônico, "sem fonte").

**Blocked by:** None (can start immediately).

**Status:** resolved

- [x] Um módulo no repositório é o único que lê e grava o controle editorial; a leitura preenche os padrões de todas as seções e anexa o registro de Revisões, como o lint faz hoje.
- [x] Gravar é canônico: chaves de topo em ordem fixa, normas em ordem numérica em português (CPC 2 antes de CPC 10), indentação de 2 espaços, quebra de linha no fim; gravar, ler e gravar de novo dá o mesmo arquivo, e a ordem de entrada não muda a saída.
- [x] Gravar é atômico (arquivo temporário e renomear); dado inválido (forma da conferência, data, contagem negativa) é recusado com mensagem clara e não toca no arquivo.
- [x] As ferramentas locais que gravam o controle (concluir, aceitar, verificar-fidelidade com registro) passam a usar as operações; a leitura crua do controle nas ferramentas sai.
- [x] "Sem fonte" definido num lugar só; as ferramentas importam.
- [x] Regravar o controle atual pelo módulo dá diff vazio ou um único commit de normalização; `npm run check` passa; testes atravessam só a interface do módulo, em pasta temporária (prior art: testes do guarda de palavras); mutações novas para ordenação e validação são pegas.

## Comments

Resolvido em 29/11/2026 nesta sessão, no branch `estado-editorial/01-dono-do-controle`. Módulo de estado editorial com `ler`, `marcarRevisada`, `registrarTachados`, `aceitarDivergencias`, `registrarConferencia` e `normalizar`; os validadores e "sem fonte" mudaram para ele (o lint reexporta). Ferramentas locais (aceitar, concluir, verificar-fidelidade, tabelas) migradas; a leitura e a gravação próprias do módulo de proveniência saíram. Normalizar o controle real mudou só a ordem de uma entrada das exceções do sumário (CPC 51). `concluir` rodado no CPC 29 regravou os mesmos valores. 13 mutações novas do estado, todas pegas.
