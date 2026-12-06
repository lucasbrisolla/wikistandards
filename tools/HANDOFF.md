# Handoff: wikistandards (UI + fidelidade das normas)

Escrito em 2026-11-24 e atualizado em 2026-12-04, fim do dia (CPC 38, 31, 25, 39, 33, 41, 46, 47, 50 e 32 concluídos; PME parcial), para uma sessão nova, sem nenhum contexto anterior. As seções 4, 8 e 9 trazem o estado de 04/12; o que não foi mexido continua descrevendo 29/11. O histórico está no `git log`.

## Prompt para abrir a sessão

> Leia `tools/HANDOFF.md` inteiro, depois confira o estado com `git status` na pasta `wikistandards` antes de agir. Para revisar uma norma, siga a skill `skills/revisao-editorial-normas/SKILL.md` do repositório. Comece me dizendo o que entendeu e qual norma ou ticket você sugere pegar.

## 1. O projeto em uma frase

`wikistandards` é um site Docsify com 215 normas contábeis brasileiras (CPC, ICPC, NBC TA/CTA, NBC TG/ITG/CTG/OTG, NBC TI) em Markdown, convertidas de PDF. O trabalho tem duas frentes: **(a) a interface do site** (feita e mesclada) e **(b) a fidelidade e a limpeza das normas em relação aos PDFs** (em andamento, organizada em 11 tickets).

## 2. Regras de trabalho do usuário (valem sempre)

- Fala português; respostas em português do Brasil.
- **O repositório `wikistandards` é compartilhado com outra pessoa.** Portanto: nada de dependência pesada nele (Playwright, poppler); o `AGENTS.md` fica enxuto (só ponteiros); validações em scripts separados, documentadas no `CONTRIBUTING.md`. Ferramentas que precisam de PDF ou navegador moram **fora** do repositório, em `wikistandards-tools`.
- **Não alterar texto normativo.** Ajustes editoriais só de estrutura/legibilidade. Qualquer correção de palavra (inclusive as que o verificador aponta) exige aprovação explícita: liste cada uma com o trecho do PDF e espere o "ok". Isso vale também para normas já concluídas. **Exceção (aprovação em bloco, 28/11):** número truncado pelo conversor ("1.3" → 1.300) e palavra partida ou grudada pelo conversor ("cont racts", "Ocomprador") se corrigem sem perguntar, conferindo na imagem do PDF e listando no commit. Paráfrase, concordância trocada e texto que falta (nota, título, frase) continuam indo para o usuário, um a um.
- **Mesclar na `main` sem pedir** (desde 27/11): trabalhar numa branch, **um commit só por norma** (estrutura + palavras aprovadas + registro; pedido de 28/11), `git merge --no-ff`, apagar a branch mesclada. **Push só quando o usuário pedir.** Ao terminar, mostrar o trabalho (links `http://127.0.0.1:8765/#/normas/CPCs/CPC_XX` e o que mudou).
- Confirmar antes de outras ações que saem da máquina ou são difíceis de desfazer.
- O que o usuário aprecia: verificar de verdade antes de afirmar (screenshots com Playwright, testes que **reprovam** quando um defeito é plantado de propósito), números concretos, recomendação clara com ressalvas honestas, e dizer o que **não** foi verificado.
- Commits em português, no estilo `feat(ui): ...` / `feat: ...`, com o trailer de coautoria que a sessão indicar.
- O verificador de segurança do ambiente já barrou comandos inofensivos (regex com barra invertida, heredocs longos) por parecerem remoções. A saída que funcionou: escrever o script com a ferramenta Write e rodar `node arquivo.mjs` num comando simples. Não contornar o bloqueio.

## 3. Mapa de pastas (todas em `/mnt/9618ecad-f1b2-4372-998c-efd159046c22/home/lucas/`)

| Pasta | O que é | Estado |
| --- | --- | --- |
| `wikistandards/` | repositório principal, **na `main`** | confira com `git status`; commits sem push: `git rev-list --count origin/main..main` (nada empurrado desde 27/11); branches abertas: `editorial/cpc-pme` (trabalho parcial, ver seção 4), `editorial/cpc-14` (parcial, antiga, precisa de rebase) e as de ticket já mescladas |
| `wikistandards-t01/` | **worktree** antigo, na branch `feat/marcadores-de-imagem` (`a58680a`) | já mesclado; pode ser removido junto com as 4 branches dos tickets, quando o usuário quiser |
| `tools/` | ferramentas locais, **sem git** | ver `README.md` ali (tabela de comandos); tem `package.json` e `node_modules` próprios (`npm install` dentro de `tools/`), com Playwright 1.65.1; `acervo-base.json` é a base do acervo para mudanças no verificador |
| `/home/lucas/Dropbox/Obsidian Vault/3. Arquivos/Wiki Standards/PDF/<família>/` | os PDFs originais (192) | `<NORMA com espaço>.pdf`, ex.: `CPCs/CPC 02.pdf` (o da liquidação é `CPC LIQUIDAÇAO.pdf`, sem til no A). **Não existe pasta de PDFs para ICPCs** (23 normas sem fonte). |
| `/home/lucas/Dropbox/Obsidian Vault/3. Arquivos/Wiki Standards/PDF/Revisoes/` | os PDFs das 30 Revisões do CPC (90 arquivos: documento, termo de aprovação, relatório de audiência; errata da 28) | uma subpasta por Revisão + `indice.json`; baixados com `node scripts/baixar-revisoes-cpc.mjs <pasta>` do repositório (rodar de novo só baixa as que faltam) |
| `tools/revisoes/` | leituras das Revisões 28 e 29 pela ferramenta (`r28-tudo.txt`, `r29-tudo.txt`) e os scripts que aplicaram cada lote | `r28.py` (texto `NOVO`/`ANTIGO` da Revisão 28, `trecho()`, `dif()`), `secoes.py` (seção de cada norma: `SEC['CPC 04']`), `lote2.py` e `bloco1-3.py` como modelo |

Outros arquivos relevantes: `tools/specs/fidelidade-e-normalizacao-de-normas.md` (a spec), `tools/.scratch/fidelidade-e-normalizacao/issues/01..11-*.md` (os tickets, um por arquivo, com status e critérios marcados), `wikistandards/DESIGN.md` (sistema visual), memória em `/home/lucas/.claude/projects/-home-lucas-Dropbox-Obsidian-Vault/memory/`.

Há também uma branch `codex-add-cpc-nbc-ifrs-crosswalk` (existe no GitHub, não é nossa): deixe em paz.

## 4. Estado do git

**Estado em 04/12/2026 (fim do dia): 63/215 normas concluídas**, `main` em `50545c7`, árvore limpa, **192 commits sem push**. Feitas hoje, uma branch e um commit por norma, mescladas com `--no-ff`: **CPC 38, 31, 25, 39, 33, 41, 46, 47, 50 e 32**, mais três correções pós-fechamento aprovadas (CPC 38 "porterior" → "posterior"; CPC 33 "Jurosde10%" → "Juros de 10%"; CPC 25 item 103 que era lista). A Revisão 28 continua pendente em todas elas (aviso `revisao-pendente`, só aviso).

**CPCs e ICPCs completos em 05/12 (restam as NBC): CPC 14, 23, 36, 37, 40, 48, PME e ICPC 02, 03, 04, 05, 06 e 11 feitos (as ICPCs não têm PDF: só estrutura e "sem fonte").
- **PME** (`editorial/cpc-pme`, commit `ac36e3a`, **não mesclado**): 103 mil palavras, 194 páginas. Feito só o passe mecânico (194 logos, 260 romanas recuadas, 60 parágrafos emendados, cabeçalho com o nome em inglês). O verificador **só funciona com `MAX_D=30000`** (ver seção 8). Faltam: níveis de título (todos em `##`, alguns falsos, ex. "resultado e na demonstração do resultado abrangente."; `pdftohtml -xml` dá as fontes em negrito para ajudar), tachados, tabelas, figuras, 106 divergências do verificador e o registro. Sessão inteira só dele.
- **CPC 14**: parcial na branch antiga; só se o usuário pedir.
- **CPC 23**: concluído em 05/12 (a Revisão 28 segue pendente, como nas demais).
- **CPC 36, 37, 40, 48**: já têm texto das Revisões 26/29 (viram divergência a aceitar e `<del>` que não existe no PDF; o CPC 32 foi assim). Esperar muita tabela de exemplos (CPC 32, 41 e 46 deram trabalho de tabela).

**Este é o fluxo que funcionou nas últimas 10 normas** (a skill continua valendo; isto é o atalho): `git checkout -b editorial/cpc-NN`; em `tools/`: `node limpar-marcadores.mjs N --gravar`, `estruturar.mjs N --passo termos,alineas,itens,cortados --gravar`, `conferir-tachados.mjs N --gravar`, `estruturar.mjs N --passo tachados,itens --gravar`; trocar o topo (do `* Termos de uso`/`## COMITÊ…` até a tabela do sumário) pelo `standard-header` (título `CPC NN (RN) · Nome`, resumo com `<strong>IAS/IFRS NN</strong>`); `node scripts/normalizar.mjs N --gravar`; `verificar-fidelidade.mjs N`. Só então olhar o que sobra: em norma limpa (99,5%+) são 0 a 10 divergências; em norma com tabelas de exemplo, 50 a 150, quase todas de tabela. Depois: títulos pelo sumário, `concluir.mjs`, `npm run check`, foto no site, commit (mensagem num arquivo, `git commit -F`), merge, apagar a branch. O hook recusa o commit se a lista-mestra estiver desatualizada: `concluir` já a regenera, mas rode `node scripts/gerar-lista-mestra.mjs` se mexer no controle depois.

**Estado em 29/11 (fim do dia): 53/215 normas concluídas** (o dia foi das Revisões do CPC; no fim, CPC 15, 17, 19, 21, 26 e 30 concluídos), `main` em `0616932`, árvore limpa, 166 commits sem push. **CPC 28 concluído** no fim do dia (Revisão 28 ainda pendente nele). Em 28/11: concluídas CPC LIQUIDAÇÃO, 51, 01, 08, 09, 10, 11 e 12. Já estavam: CPC 00, 02–07, 13, 16, 18, 20, 22, 24, 27, 29, 35, 42–45, 49 e as ICPCs "sem fonte". Cada trabalho é uma branch `editorial/cpc-NN` ou `chore/...`, mesclada com `--no-ff` e apagada; `tools/repo.mjs` acha `../wikistandards` sozinho.

**"Concluída" (lint):** está em `revisados`; sem erro de lint; conferência registrada com `sem_explicacao: 0` e `tachados_a_conferir` (ou "sem fonte"); **conferência em dia com o texto** (a impressão sha256 do Markdown em `texto_conferido` bate com o arquivo; senão `conferencia-velha` ou `conferencia-sem-impressao`, erro); e, por ser revisada, sem nenhum aviso de defeito (`paragrafo-cortado`, `paragrafo-cortado-maiuscula`, `item-colado`, `item-em-lista`, `tachado-colado`, `alinea-emendada`, `img-placeholder` viram erro). **Mexeu no texto de uma concluída, confira de novo** (`aceitar --gravar`, `verificar-fidelidade <norma> --registrar` ou `concluir`). `tachados_a_conferir` > 0 é aceitável só se as linhas foram vistas no PDF.

**Estado editorial e rastreador (29/11):**
- `controle/revisoes.json` só se lê e grava por `scripts/lib/estado.mjs` (operações com nome, formato canônico, escrita atômica). Comando de linha: `node scripts/estado.mjs marcar-revisada | registrar-tachados <norma> [n] | incorporar-revisao <N> <norma> | conferencia-velha`. Nas ferramentas, `repo.mjs` exporta `ESTADO`.
- Rastreador de issues em markdown local: `.scratch/<funcionalidade>/` no repositório (`docs/agents/issue-tracker.md`; rótulos em `docs/agents/triage-labels.md`). Spec do estado editorial (`.scratch/estado-editorial/`): **concluída**, 7 tickets resolvidos.
- Revisão de arquitetura: `docs/arquitetura/revisao-de-arquitetura-2026-11-29.html` (6 candidatos; 1 e 3 feitos). Os pendentes viraram 8 tickets em `.scratch/aprofundamentos/issues/`, **todos resolvidos** (módulos novos: `scripts/lib/itens.mjs`, `scripts/lib/alineas.mjs`, `scripts/lib/palavras.exemplos.json`; nas ferramentas, `fonte.mjs` e o port de PDF em `poppler.mjs`). Regra nova `romana-sem-recuo` (decisão do usuário). Relatório atualizado: os seis candidatos feitos.
- Ajustes depois da spec (29/11): `situacaoDaConferencia` é a única conta de conferência velha (lint e estado); `estado.concluir(norma, { registro, dels }, validar)` simula, valida e grava numa escrita só (o `concluir.mjs` só mede e valida); testes com repositório falso usam `repo-falso.mjs` (copia `scripts/lib` inteira); `migrar-impressoes.mjs` (uso único) foi apagado. Em aberto, decisão do usuário: o hash do Markdown é do arquivo inteiro, então até espaço em branco numa concluída exige reconferir com o PDF (só quem tem as ferramentas consegue).
- Hooks locais nesta cópia (`core.hooksPath` → `tools/githooks`): sem commit direto na `main` (`PERMITIR_MAIN=1` força) e mensagem com cara de código recusada.

**Histórico:** o que foi feito dia a dia está no `git log` da `main` (um commit por norma, com o que mudou e o que foi aprovado) e na memória da sessão.

**Tachados (28/11):** a conferência à vista deixou passar texto revogado em 5 concluídas (CPC 02, 04, 06, 07, 45), que aparecia como texto em vigor. Agora `conferir-tachados.mjs` detecta o risco na imagem do PDF e liga palavra a palavra aos `<del>`; todas as concluídas foram corrigidas e conferem (os poucos "mistos" restantes são falhas do risco no próprio PDF, vistas à vista). Rode-o em toda norma nova (passo 3 da skill).

**CPC 14 pulado (28/11, a pedido do usuário):** trabalho parcial na branch `editorial/cpc-14` (commit `694045d`, não mesclado). Feito: cabeçalho, sumário, níveis de título, títulos falsos, 26 parágrafos partidos, tabela da documentação do hedge do exemplo 8 (estava embaralhada), 1ª tabela de lançamentos do exemplo 1 (gerador em `scratchpad`: uma linha por conta, data com `rowspan`). Falta, quase tudo no Guia de Implementação (p.29–76), ~159 divergências:
- refazer as ~15 tabelas de lançamentos dos exemplos 1 a 8 (Data | Entrada | Débito | Crédito) a partir da imagem do PDF; o Docling juntou contas e valores numa célula;
- números truncados pelo conversor (ex.: 5.4, 75, 91.65, 88.3, 62.7, 87.45, 8.35, 100 → 5.400, 75.000, 91.650 …): agora entram na aprovação em bloco (conferir na imagem);
- palavras que faltam: "ANEXO" antes do título do guia, a data "19/02/20X2" na tabela do exemplo 1, chamada da nota 1 em "CPC 14¹";
- palavras grudadas/partidas (aprovação em bloco): subhedge/sobrehedge (o PDF tem "sub hedge"), "hedge ado" (PDF: hedgeado); as que faltam ("ANEXO", a data, a nota) continuam pedindo aprovação;
- exceção do sumário: "CONTABILIDADE DE OPERAÇÕES DE HEDGE" (corpo: "operação");
- depois: conferir-tachados, item-colado, registro e foto.

**CPC 15 concluído (29/11):** o trabalho da branch antiga foi trazido para uma branch nova a partir da `main` (rebase daria conflito no `controle/revisoes.json`), e a branch antiga foi apagada. Além das 16 divergências (aceitas com motivo), o `conferir-tachados` achou 13 trechos revogados sem `<del>` (B28–B30, B10, 20/21 antigos etc.): o mesmo problema de 28/11 ainda aparece em normas não revisadas, então **rodar `conferir-tachados` sempre**. Mover uma tabela muda o alinhamento do verificador adiante: aceitas antigas podem deixar de casar (refazer com `aceitar.mjs` por página).

**Atenção ao `historico.mjs`:** o `git log --follow` perde a renomeação `Markdown/` → `normas/` em algumas normas (no CPC 51, a lista começa em maio, sem a versão do Docling). Para ver a extração original, use direto `git show 96aa3f6:Markdown/CPCs/<arquivo>.md`.

**Origem do Markdown:** o usuário extraiu tudo com o Docling (primeiro commit, pasta `Markdown/`) e depois passou uma LLM revisora (commit `7790a01`). A revisão às vezes **tirou texto** (no CPC 29, todo o texto revogado). Antes de corrigir uma norma muito abaixo do PDF, rode `node historico.mjs <norma.md>`: se a primeira versão estiver mais fiel, parta dela (foi o que se fez no CPC 29, a partir de `96aa3f6`, com os 61 tachados conferidos à vista).

## 5. O que está feito

**Interface (mesclada, `DESIGN.md` descreve tudo):** CSS/JS separados do `index.html`; cores em tokens (claro/escuro são dois conjuntos de valores) com contraste verificado; busca acessível (combobox, resultados com selo e trecho destacado, sugestões, tela cheia no celular); sidebar com seções; sumário que acompanha a leitura; botão de aparência (sol/lua + menu com ✓), interruptor de revogados (só em páginas com trecho revogado: 20 de 215 normas), botão ☰ redondo; tipografia de leitura (coluna de ~80 caracteres, 17px); barras de rolagem do tema; busca vira botão redondo com a barra lateral recolhida. Ficou de fora, a pedido: estilos de impressão.

**Validações (na `main`):** `npm run check` = lint de HTML, ESLint, `lint:site` (rem ≥ 0,8125rem, valor de cache único, links de navegação), `contraste` (75 pares × 2 temas, falha se houver cor literal fora dos tokens), `npm test`, lint editorial das normas (`--erros`: só erros reprovam), lista-mestra em dia. Roda no hook de pre-commit.

**Lint editorial (`scripts/lib/normas.mjs`).** Erros: cabecalho, boilerplate, alinea-quebrada, heading-salto, sumario-sem-heading (aceita "Sumário" ou "Índice"), tachado-nao-confirmado, proveniencia, divergencias-aceitas. Avisos que apontam defeito real (em norma revisada viram erro): paragrafo-cortado, alinea-emendada, tachado-colado, item-colado, img-placeholder. Avisos de tabela (27/11), a conferir à vista: numero-truncado (célula `1.32` numa tabela com milhares `1.320`; 225 casos em 24 normas) e celula-repetida (linha com 3+ células iguais, sinal de célula mesclada mal convertida; 21 normas, incluindo o ICPC 09, que está concluído).

**Ferramentas locais (em `tools/`, comandos no README):**
- fidelidade: `verificar-fidelidade.mjs` (com `--registrar`, `--revisados`, `--tudo --base acervo-base.json`), `aceitar.mjs`, `tabelas.mjs` (o que sobra na conta de cada tabela), `historico.mjs`;
- estrutura: `estruturar.mjs --passo termos|sumario|alineas|itens|cortados|notas|tachados`, `cabecalho.mjs`, `limpar-marcadores.mjs`;
- tachados: `tachados.mjs` e `conferir-tachados.mjs` (risco na imagem do PDF, palavra a palavra contra os `<del>`);
- fechamento: `concluir.mjs` (revisados, tachados, proveniência, lista-mestra, lint; sem commit);
- site: `foto.mjs`, `smoke.mjs`; testes de mutação: `mutar.mjs` com as listas em `mutacoes/`.

**O verificador explica sozinho** (detalhes no README): rodapé (linha na borda da maioria das páginas; um terço delas em norma de 12+ páginas), número de página na borda, bloco de termos, nota sobrescrita colada, trecho movido (até 100 palavras; 400 se for longo ou número de item com letra), tabelas (mesmas palavras em outra ordem; com folga de 15 palavras para divergências de até 60, soma de tabelas vizinhas e segunda passada, só quando a conta estrita não fecha), número truncado. Comparação truncada nunca é explicada. Testes de integração com os PDFs reais do CPC 02, 08 e 29. **Ao mudar o verificador, rode `--tudo --base acervo-base.json`: nenhuma norma pode piorar.**

**Conferência por linha de tabela: testada e descartada (27/11).** A ideia era conferir se rótulo e número de cada linha de tabela estão na mesma linha do `pdftotext -layout`. No próprio PDF do CPC 29, o (68.100) da DFC fica na linha de cima de "Aquisição de imobilizado", então a checagem aprovaria o erro do Docling e acusaria a versão corrigida; sem tolerância, 40 de 338 linhas das CPCs revisadas viram aviso, quase todos falsos. Valor em linha errada continua sendo achado só à vista (foto da tabela contra a página do PDF).

**Tickets de fidelidade (spec em `specs/`):**

| # | Ticket | Onde | Estado |
| --- | --- | --- | --- |
| 01 | Regra única de "palavra" (`palavrasDe`, `compararPalavras`) | repo | commitado |
| 02 | Verificador de fidelidade (CPC 02, só leitura) | tools | feito |
| 03 | Normalizador de espaços duplicados | repo | commitado |
| 04 | Palavras partidas (reparo seguro), alíneas, trocas | tools | feito |
| 05 | Verificador em lote, "sem fonte", resumo por família | tools | feito |
| 06 | Marcadores `<!-- image -->`: logo ou figura | repo + tools | feito (opção do normalizador commitada) |
| 07 | Extrair figuras reais para `assets/` | repo | piloto CPC 02 feito e mesclado na `main` (`022e99a`, 2026-11-27); demais normas a fazer |
| 08 | Guarda "nenhuma palavra mudou" (compara com o git) | repo | commitado |
| 09 | Proveniência do PDF + critério de "concluída" | repo + tools | feito e mesclado na `main` (`abe14ec`, 2026-11-27) |
| 10 | Lint: marcador de imagem vira erro | — | **a fazer** (só depois de 07) |
| 11 | Atualizar skill editorial e documentação | repo | feito: `skills/revisao-editorial-normas/` (SKILL.md em 9 passos + referencia.md), CONTRIBUTING |

### Revisões do CPC (issue #3, aberto por um usuário em 24/11; o usuário respondeu no GitHub)

**O problema:** as Revisões de Pronunciamentos Técnicos nº 26, 28 e 29 não estavam no texto porque **faltam nos próprios PDFs das normas** baixados do CPC (a conversão não perdeu nada). Nos PDFs, a anotação nova é "(Alterado pela Revisão de Pronunciamentos Técnicos nº N)", não "Revisão CPC N".

**Ferramentas:** `scripts/baixar-revisoes-cpc.mjs` (repositório) baixa as Revisões; `controle/revisoes-do-cpc.json` registra norma a norma `pendente`/`incorporada` e o lint avisa (`revisao-pendente`, só aviso; `npm run resumo` conta). Aqui: `node marcas-revisao.mjs <revisao.pdf> [--tudo]` lê sublinhado (`{+entra+}`) e tachado (`[-sai-]`) do PDF da Revisão. **Escapam** marca dentro da palavra ("CPC ~~38~~48" sai "4838"), vírgula/ponto tachados e risco curto: confira **cada item na imagem** (`pdftoppm -png -r 90 -f N -l N`). Docling não lê essas marcas em PDF.

**Auditoria antes de marcar `incorporada` (29/11):** `node marcas-revisao.mjs <revisao.pdf> --auditar ../normas/CPCs/CPC_NN.md` acha a seção da norma no documento e confere: todo sublinhado tem de estar no texto em vigor (fora de `<del>` e das notas "(Incluído pela…)") e nenhum tachado de 4+ palavras pode continuar em vigor no mesmo contexto. Sai 1 se houver problema. `--secao "CPC 48"` mostra só a seção. Passa nas 31 normas incorporadas e pega o erro do lote 1 (ICPC 01 sem a referência à ICPC 17). Não vê vírgula nem ponto (compara palavras): a imagem continua valendo para pontuação. Uma frase inteira apagada aparece em pedaços (o que sobra sem cobertura).

**Regras decididas pelo usuário (29/11):**
- Aprovação em bloco por lote (lista item a item: texto antigo, novo, página), não palavra a palavra.
- Item alterado: antigo em `<del>` (nota antiga fora do `<del>`), novo abaixo com "(Alterado/Alterada pela Revisão de Pronunciamentos Técnicos nº N)"; item novo com "(Incluído/Incluída pela …)"; tabela inteira é substituída, com "(Tabela alterada pela …)".
- **Vale a redação inteira da Revisão** ("passam a vigorar com as seguintes redações"), mesmo onde o texto-base dela difere do PDF compilado (ex.: CPC 48 B4.1.20 "a partir do conjunto subjacente"; CPC 40 11A "ao fim"). Listar essas diferenças no commit.
- **Erros de digitação do documento são reproduzidos** ("tem" sem acento, "B4.1.8.10A", "B4.1.7 q B4.1.19", "Pronunciamento Técnico 23" sem "CPC"); registrar em `observacao` no controle. Exceção: ponto final que o documento tacha junto com o texto antigo é mantido.
- Revisão 28: o documento traz "aprovada pelo CPC em **XXXXX de 2025**" (46 vezes); preencher **10 de outubro de 2025** (termo de aprovação).
- Nota de rodapé: `<sup>*</sup>` no ponto citado e o texto da nota logo **depois do item** (nunca no meio de uma lista).
- Seção de vigência que o texto compilado não tem (ex.: CPC 22, 24, 45, 16): criar o título com o nome que a Revisão usa.
- Em norma concluída, todo `<del>` novo entra em `tachados` (o script do lote atualiza); senão o `check` falha.

**Estado:**
- **Revisão 26: incorporada** (CPC 32 tabela do Exemplo 8; CPC 48 item 5.7.2).
- **Revisão 29: incorporada** nas 7 normas (CPC 03, 12, 25, 36, 37, 40, 48). Vigência 1º/1/2026. O 39AJ do CPC 37 é anunciado mas não existe no documento (não criado); sumário do CPC 03 mantém "44A–44E". OCPC 10 fora do acervo.
- **Revisão 28** (CPC 51/IFRS 18, vigência 2027): **concluída em 06/12/2026, 46 normas incorporadas, nenhuma pendente** (a última, o CPC 23, em `01c3dd9`). O estado vem do controle, não deste texto: `npm run revisoes` (em `tools/`). Um branch/commit por norma, sem push.
  - **Pontas soltas da Revisão 28:** `catalogo/cpc-map.md`, `catalogo/nbc-tg-itg-ctg-map.md` e `catalogo/ey-good-group-…md` ainda citam o título antigo do CPC 23 (não alterados); CPC 32 (98H) e CPC 40 (44II): nota de rodapé sem data na Revisão, reproduzida assim; CPC 37 E2 sem texto na Revisão. No CPC 23 o texto da Revisão foi reproduzido com os erros dela (item 3 "incluindo seleção e na aplicação", 27C "a o reconhecimento", 11(b) sem "CPC 00").
  - **Modelo para uma próxima Revisão** (receita, passo a passo):
    Scripts em `revisoes/cpcNN.py` (modelo: `cpc23.py`, o mais completo): (1) `node marcas-revisao.mjs <Revisao.pdf> --secao "CPC NN"` e conferir as páginas em imagem (a leitura perde ponto final, vírgula e parênteses riscados junto com o texto antigo); (2) escrever `cpcNN.py` (comece por `r = Revisao(…).secao('<texto onde a norma começa>')`, para `novo()` não casar com outra norma; início repetido sem recorte falha) com `Normas.alterar/depois/trocar` (alínea aninhada mantém indentação; a linha em branco que o lint exige antes de `<del>`/item vem sozinha na gravação); (3) `python3 revisoes/cpcNN.py --gravar`; (4) `MAX_D=30000 node verificar-fidelidade.mjs <md> --registrar` (1 a 5 min), `aceitar.mjs <md> --pagina N --motivo "Revisão nº 28" --gravar` por página divergente, `marcas-revisao.mjs --auditar <md>`; (5) `concluir.mjs <md>`, `n.incorporar(28, …)`, `npm run check`; (6) git: `git checkout -b editorial/rev28-cpc-NN`, `git commit -F <arquivo>`, `git checkout main`, `git merge --no-ff -m "Merge …"`, `git branch -d` (o hook recusa commit na main).
- **Lição de 29/11:** extrair a seção da Revisão pelo número (`secoes.py`), nunca por um número fixo de linhas: um corte em 22 linhas escondeu uma referência nova da ICPC 01 (corrigida em `3dffe32`). Antes de mesclar um lote, listar todas as linhas marcadas da seção e conferir uma a uma contra o diff.
- Ao revisar depois uma norma contra o PDF dela, o texto vindo da Revisão aparece como divergência: aceitar com o motivo "Revisão nº N" (`aceitar.mjs`).

Docling: a instalação do Mint antigo roda com o Python 3.12 do uv; o comando está na memória `wikistandards-tools-locais`. Ele não lê sublinhado nem tachado de PDF (só de docx/HTML).

## 6. Como rodar

```sh
# repositório (pasta wikistandards ou o worktree)
npm run check                       # tudo que é rápido; roda também no hook de pre-commit
npm test                            # testes do repositório
node scripts/lint-normas.mjs <norma.md>           # diagnóstico de uma norma; --pending lista o que falta
node scripts/normalizar.mjs <norma.md>            # mostra o diff; só grava com --gravar
node scripts/guardar-palavras.mjs [--permitir-remocao "Termos de uso"]   # "nenhuma palavra mudou"

# ferramentas (pasta tools)
npm test                            # 132 testes (os de integração usam os PDFs reais do CPC 02, 08 e 29)
npm run mutar -- mutacoes/explicacoes.json        # 30 mutações; lint-normas.json 19; ferramentas.json 22; tachados.json 8; guarda.json 2
npm run smoke                       # navegador, dois temas; SITE_DIR aponta o repositório
node verificar-fidelidade.mjs ../normas/CPCs/CPC_02.md   # --registrar grava a proveniência
node verificar-fidelidade.mjs --revisados         # todas as revisadas
node aceitar.mjs <norma.md> --pagina N --motivo "…"   # só grava com --gravar
node cabecalho.mjs <norma.md>                     # só grava com --gravar
node historico.mjs <norma.md>                     # versões no git contra o PDF
node limpar-marcadores.mjs <norma.md>             # plano de marcadores; só grava com --gravar
node conferir-tachados.mjs <norma.md>             # tachados do PDF contra os <del>; --gravar nas linhas inteiras
node estruturar.mjs <norma.md> --passo alineas,itens,cortados   # mostra; --gravar grava
node tabelas.mjs <norma.md> --pagina N            # por que a conta da tabela não fecha
node concluir.mjs <norma.md>                      # fecha a norma (sem commit)
node verificar-fidelidade.mjs --tudo --base acervo-base.json   # comparação com a base do acervo
npm run foto -- CPCs/CPC_29 "trecho"              # foto de um trecho no site (servidor na 8765)
```

Servidor de teste do site: `python3 -m http.server 8765 --bind 127.0.0.1` na raiz do repositório. Numa sessão nova ele pode ainda estar rodando: `curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:8765/index.html`.

## 7. Decisões pendentes (precisam do usuário)

- **ICPC 23** (concluído, linha 23): o rótulo "**Nota 1:**" deveria virar chamada sobrescrita? O usuário deixou de lado.
- **ICPC 09** (concluído, linha 170): "Balanço Individual da Cia. B" repetido em 4 colunas, sem PDF para conferir. Deixado de lado.
- **Números de lista inventados** pelo conversor no acervo ainda não revisado: hoje se tiram norma a norma (`estruturar --passo alineas/itens`); um reparo em lote só com o PDF como prova, se o usuário quiser.
- **Push**: só quando o usuário pedir.

## 8. Armadilhas já pagas (não repetir)

- **Docsify:** o deslocamento de âncoras é a opção `topMargin` (hoje 96), não `scroll-padding`. No celular o Docsify usa `body.close` para "menu **aberto**" (inverso do desktop), por isso há media queries com `min-width: 769px`. Os 404 de `_sidebar.md` em subpastas se evitam com `alias`. Em carga nova com `?id=`, o título pousa mais embaixo que o esperado depois que a fonte da web carrega (largura da coluna muda): **não resolvido**, o usuário disse "deixa pra lá".
- **Hooks e testes que usam git:** o hook `pre-commit` roda `npm run check`; dentro dele o git exporta `GIT_DIR`/`GIT_INDEX_FILE`, que fariam testes com repositórios temporários mexer no repositório real. Os testes do guarda limpam as variáveis `GIT_*`.
- **Worktree:** `node_modules` do worktree deve vir de `npm ci` próprio. Um link simbólico para o `node_modules` da pasta principal quebra (ela perdeu o `eslint-plugin-html`), e o `.gitignore` só ignora a pasta, não o link.
- **Playwright:** 1.65.1 pede o Chromium 1255 (instalado, em `~/.cache/ms-playwright`; o 1234 antigo ficou sem uso). `CHROMIUM_PATH` aceita outro.
- **Testes de mutação:** o padrão deste trabalho é plantar um defeito no código e ver o teste reprovar. Em duas ocasiões a primeira rodada deixou defeitos sobreviverem (faltavam testes negativos): confira sempre.
- **Marcadores:** o casamento marcador × imagem é em ordem, com tolerância de uma página, e **no empate o marcador é tratado como figura** (errar mantendo é seguro). As imagens do `pdfimages` precisam estar ordenadas por página.
- **Palavras:** `%` e `$` são palavras próprias; número com decimal/milhar/fração é uma palavra; maiúsculas não importam, acentos importam; texto riscado `<del>` conta como texto normal.

- **Parágrafo partido com continuação em maiúscula (29/11):** o lint `paragrafo-cortado` só pega continuação em minúscula. Em norma crua, procurar também parágrafo sem pontuação final seguido de parágrafo que não começa com rótulo de item (ex.: "…de acordo com o Pronunciamento Técnico" / "CPC 18 - …"); achou casos no CPC 15, 19 e 30. Vale virar regra do lint (aviso).
- **Figura vetorial (diagrama sem imagem no PDF):** o Docling perde o texto. Recortar a região com `pdftoppm -r 200 -x -y -W -H` (coordenadas em pt × 200/72), juntar pedaços de páginas com `magick a.png b.png -append`, cobrir rodapé com `magick … -fill white -draw "rectangle …"`; salvar em `assets/cpc-NN-item-fluxograma.png` com texto alternativo que transcreve; aceitar o texto da figura com motivo (CPC 19: B10, B21, B33).
- **Tabela com célula mesclada:** refazer em HTML (`<table>` com `rowspan`/`colspan`), como a do B27 do CPC 19 e a do C72 do CPC 15; o Docling duplica a célula mesclada.
- **Commit:** escrever a mensagem num arquivo e usar `git commit -F arquivo`; dois heredocs no mesmo comando já misturaram a mensagem com um script (CPC 30, corrigido antes do push).
- **Servidor local:** `npm run serve` na pasta `wikistandards` (porta 8765, a padrão do `foto.mjs`); as portas 8000, 5173 e 8123 são de outros projetos. `foto.mjs --ocorrencia N` escolhe entre trechos repetidos.
- **Mutação que ficou plantada (achada em 29/11):** uma rodada de `npm run mutar` interrompida em 28/11 deixou a mutação "sumário não junta" no `estruturar.mjs` (`0;` no lugar de `out.splice(k, 1), out.splice(k + 1, 1);`), e o `npm test` travava para sempre no teste do sumário. Restaurado. Agora o `mutar` restaura o arquivo em Ctrl+C/kill e tem tempo-limite; `mutacoes.test.mjs` acusa mutação plantada (ou mutação velha, depois de reescrever o código: atualize o `de`).

- **Retro de 29/11, feita:** lint `paragrafo-cortado-maiuscula`, `item-em-lista` e `item-colado` ampliado (pegou 159 itens como lista e 34 itens colados em 20 concluídas, corrigidos); auditoria `marcas-revisao --auditar`; `verificar-fidelidade --por-pagina`/`--pagina N`; `revisoes/aplicar.py` (biblioteca dos lotes, com testes: `python3 -m unittest discover -s revisoes`); `npm run serve`; regras de Revisão no `CONTRIBUTING.md`.
- **Item que começa com `<del>` não abre lista (29/11):** "<del>6. …</del>" é parágrafo no Markdown, então o item seguinte gruda nele. A regra `item-colado` tratava isso como lista numerada e deixava passar; corrigida (achado nas fotos do CPC 28) e 22 casos em 7 concluídas consertados. **Sempre fotografar** os trechos com item tachado antes de concluir.
- **Tachado "misto" com quase tudo riscado:** o detector perde a palavra curta do fim da linha do PDF; conferir à vista e pôr a linha inteira em `<del>` (nota da Revisão fora).
- **Controle editorial (29/11, ticket 01 do estado editorial):** `controle/revisoes.json` só se lê e grava por `scripts/lib/estado.mjs` do repositório; aqui, `repo.mjs` exporta `ESTADO` (operações `ler`, `marcarRevisada`, `registrarTachados`, `aceitarDivergencias`, `registrarConferencia`). Spec concluída (7 tickets): conferência guarda a impressão do Markdown (`texto_conferido`), o lint acusa `conferencia-velha`; `aceitar --gravar` e `concluir` já registram a conferência; `scripts/estado.mjs` (repositório) é o comando de linha, inclusive `incorporar-revisao` com trava e `conferencia-velha`; `aplicar.py` grava o controle por ele. Tickets em `wikistandards/.scratch/estado-editorial/issues/`.
- **Hooks locais (29/11):** `core.hooksPath` desta cópia aponta para `tools/githooks` (o `.githooks` do repositório é compartilhado). `pre-commit` recusa commit direto na `main` (`PERMITIR_MAIN=1` força) e depois roda o do repositório; `commit-msg` recusa mensagem com cara de código. Desfazer: `git config core.hooksPath .githooks`.

- **Rodada de 04/12 (CPC 38 a 50), o que custou caro:**
  - **Norma grande derruba o verificador** (`comparação truncada`, 11% de similaridade, "incerto" em todos os marcadores): o limite de diferenças era 4000. `MAX_D=30000 node verificar-fidelidade.mjs …` (também vale para `limpar-marcadores` e `concluir`). O código lê `process.env.MAX_D` em `fidelidade.mjs` e `marcadores.mjs` (fora do repositório). Sem o `MAX_D` ele diz que a norma está péssima quando está ótima.
  - **`aceitar --gravar` em lote:** o número de "sem explicação" sobe e desce a cada aceita (as já aceitas mudam o alinhamento). Rode por página, em rodadas, até zerar (`Nenhuma divergência sem explicação passa no filtro` = página limpa). Aceitar divergência de tabela é legítimo (a ordem de leitura do PDF em tabela é outra), **mas o motivo só pode dizer "conferido à vista" onde você olhou a imagem**: o classificador do ambiente barrou, com razão, um motivo "conferido na imagem da página N" em páginas que eu não tinha visto. Use "conferido contra o texto em layout da página" quando a fonte foi o `pdftotext -layout`.
  - **Tabela de exemplo desmontada pelo Docling** (CPC 32, 41, 46): o `pdftotext -layout` da página é a melhor fonte (números e colunas alinhados, sem truncar); para tabela com cabeçalho mesclado ou sem texto, `pdftoppm -r 140 -x -y -W -H` e ler a imagem. Refazer em HTML (`<table>` com `colspan`/`rowspan`). Ver `auxiliares/` (scripts soltos e `LEIA-ME.md`).
  - **Chamada de nota colada no PDF** ("imputado1", "3.3336", "900.00013"): o MD tinha "imputado 1" ou o número sem a chamada; o certo é `palavra<sup>N</sup>` (o verificador cola as duas). `auxiliares/sup.py` faz o grosso. O texto da nota é `<sup>N</sup> Texto`, depois do item/tabela, não no meio.
  - **Notas de rodapé, títulos e palavras que o conversor perdeu** vão ao usuário **numa pergunta só, com o texto exato do PDF** (`pdftotext -layout`), depois de fazer todo o resto. Aprovado, entra e vai listado no commit.
  - **Restos do conversor agora o lint pega** (`scripts/lib/conversor.mjs`, erro em norma revisada): `entidade-html` (&amp; &gt;), `latex-solto` ($$$…$$), `caractere-do-conversor` (U+F0B7), `sobrescrito-solto` (chamada de nota como linha só com número), `titulo-fragmento` (## ser utilizado; ou), `numero-inventado` ("5. 4A Este…", "- 5."), `item-sem-ponto-em-lista` ("- 103 A Revisão…") e, só como aviso, `nota-dentro-do-del`. O que ainda **não** pega, e continua à vista: ordinais "1º" que o PDF extrai como "1 o" (aceitar); título falso com inicial maiúscula e ponto final ("Valor Recuperável de Ativos."); item que virou título numerado longo ("## 91. A entidade deve…"); acento combinante no sumário ("BENEF Í CIOS": normalizar com NFC antes de trocar); "palavra N" no lugar de `palavra<sup>N</sup>` (o verificador acusa, o lint não).
  - **`conferir-tachados --gravar` põe a nota da Revisão dentro do `<del>`**; a regra é nota fora. Depois de gravar: `re.sub(r'( \((?:Eliminad|Incluíd|Alterad)[oa]s? pela [^)]*\))</del>', r'</del>\1', texto)`. Linha "misto" no relatório costuma ser só isso (texto riscado, nota não). Tabela riscada no PDF: `<del>` em cada célula.
  - **Texto da Revisão (26, 29 …) não tem equivalente no PDF**: o `<del>` e o texto novo aparecem como `del-a-mais`/divergência; aceitar com o motivo "Revisão nº N". O PDF é o texto **anterior**. A tabela antiga que o PDF traz como imagem (CPC 32, Exemplo 8) fica como figura, antes da tabela nova.
  - **Figura vetorial/imagem**: `pdftoppm -png -r 200 -singlefile -x -y -W -H` recorta (CPC 25, 33, 38); imagem embutida sai com `pdfimages -png -f N -l N`. Caminho no Markdown: `../../assets/…`; texto alternativo transcrevendo a figura inteira; aceitar a divergência do texto da figura. Marcador `<!-- image -->` que é logo (223x140) sai.
  - **Lint `romana-sem-recuo`** confundia "(i)" romana já recuada logo depois de "(h)" com a letra "(i)" que vem depois (CPC 46, item 93): corrigido em `scripts/lib/alineas.mjs`, com teste.
  - **`foto.mjs`** acha a primeira ocorrência do trecho; se ele existir antes (ex. título repetido), a foto sai de outro lugar. Use uma frase única do trecho que quer ver.
  - **Vigência da lista dos hooks:** commit recusado por "lista-mestra desatualizada": `node scripts/gerar-lista-mestra.mjs`.
  - **Aprovação em bloco ainda vale** para número truncado e palavra partida/grudada (listar no commit); acrescentar texto que falta, não.

## 9. Próximos passos sugeridos, em ordem (04/12)

0. **Normas que faltam (13):** ordem por tamanho/atrito: **CPC 37**, **CPC 36**, **CPC 40**, **CPC 48** (têm Revisão 26/29: aceitar o texto da Revisão com o motivo "Revisão nº N"; muita tabela, ver seção 8); **PME** (sessão inteira; retomar da branch `editorial/cpc-pme`, com `MAX_D=30000`); **CPC 23** por último; **ICPC 02–06 e 11** (sem PDF: estrutura, `concluir` como "sem fonte"; ICPC 04 e 05 têm ~1,4 mil palavras); **CPC 14** só se o usuário pedir.
1. **Revisão 28:** concluída (46 normas). Nada pendente; a receita para a próxima Revisão está na seção 5.
2. **Push**: só quando o usuário pedir (commits à frente: `git rev-list --count origin/main..main`).
3. ICPC 23 e ICPC 09 (seção 7) só se o usuário pedir.
4. **Ticket 07** (figuras) nas normas que ainda têm figura (CPC 17, 36 e NBCs); depois o ticket 10. (CPC 25, 33, 38 já têm as figuras recortadas.)
5. Se a rodada continuar assim: vale transformar `auxiliares/` em ferramenta de verdade (`refazer-tabela` a partir do `pdftotext -layout`), com teste; hoje é copiar e colar.

## 10. Pendências de UI conhecidas

Estilos de impressão (excluídos a pedido); topo editorial padrão das normas (só o CPC 51 tem; depende de metadados); faixa de tablet (768–1100px) nunca foi vista em screenshot; tabelas de 11–12 colunas (ICPC 01, CPC 46, NBC TG 900) rolam na horizontal; o botão ☰ cobre parte do último item da sidebar quando ela não tem rolagem.
