# 08: Fonte da norma: PDF, família e caminho no site resolvidos num lugar só

**What to build:** um módulo resolve, para uma norma, o PDF de origem, a família e o caminho no site, e aplica num lugar só a precedência entre PDF indicado na linha de comando, pasta de PDFs indicada e variável de ambiente. Todas as ferramentas locais passam a usá-lo (hoje elas importam um módulo de lote só para achar o PDF, e cada uma lê as opções do seu jeito). Correções que vêm junto: aceitar passa a respeitar a pasta de PDFs indicada; a biblioteca Python de aplicação de Revisão deixa de ter o caminho do repositório fixo. Candidato 6 (menor ganho; fazer por último). Fonte: revisão de arquitetura em `docs/arquitetura/revisao-de-arquitetura-2026-11-29.html`.

**Blocked by:** None (can start immediately).

**Status:** ready-for-agent

- [ ] Um módulo de fonte da norma; as ferramentas não resolvem PDF nem caminho por conta própria.
- [ ] Mesma precedência de opções em todas as ferramentas (teste da precedência).
- [ ] Aceitar respeita a pasta de PDFs indicada; a biblioteca Python acha o repositório sem caminho fixo.
- [ ] Mutações pegas.
