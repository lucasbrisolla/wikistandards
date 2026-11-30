# 08: Fonte da norma: PDF, família e caminho no site resolvidos num lugar só

**What to build:** um módulo resolve, para uma norma, o PDF de origem, a família e o caminho no site, e aplica num lugar só a precedência entre PDF indicado na linha de comando, pasta de PDFs indicada e variável de ambiente. Todas as ferramentas locais passam a usá-lo (hoje elas importam um módulo de lote só para achar o PDF, e cada uma lê as opções do seu jeito). Correções que vêm junto: aceitar passa a respeitar a pasta de PDFs indicada; a biblioteca Python de aplicação de Revisão deixa de ter o caminho do repositório fixo. Candidato 6 (menor ganho; fazer por último). Fonte: revisão de arquitetura em `docs/arquitetura/revisao-de-arquitetura-2026-11-29.html`.

**Blocked by:** None (can start immediately).

**Status:** resolved

- [x] Um módulo de fonte da norma; as ferramentas não resolvem PDF nem caminho por conta própria.
- [x] Mesma precedência de opções em todas as ferramentas (teste da precedência).
- [x] Aceitar respeita a pasta de PDFs indicada; a biblioteca Python acha o repositório sem caminho fixo.
- [x] Mutações pegas.

## Comments

Resolvido em 29/11/2026 (ferramentas locais). Módulo `fonte.mjs`: `fonteDaNorma(md, { argv, env })` devolve caminho no site, família, pasta de PDFs, PDF e o nome relativo do PDF; `pastaDePdfs`, `localizarPdf`, `arquivoDoPdf` e a pasta padrão moram só aqui (saíram do módulo de lote, da conferência e de cada ferramenta). Precedência: `--pdf` > PDF na pasta; pasta = `--pdfs` > `PDF_DIR` > padrão. Migradas: aceitar (agora respeita `--pdfs`), cabeçalho, concluir, tabelas, conferir-tachados, histórico, limpar-marcadores, verificar-fidelidade e tachados. `aplicar.py` acha o repositório por `SITE_DIR` ou pela pasta irmã, como o `repo.mjs` (os scripts de lote antigos ficam como histórico). Testes da precedência e dos casos sem PDF; 6 mutações novas (1 sobreviveu e ganhou teste), 60/60 e 6/6. No acervo: CPC 29 concluído e verificado sem mudança; aceitar com `--pdfs` para pasta sem o PDF responde "sem fonte".
