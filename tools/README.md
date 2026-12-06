# tools (ferramentas de conferência)

Ferramentas do mantenedor para conferir normas contra os PDFs. Moram em `tools/`, com `package.json` e
`node_modules` próprios: o `npm ci`, o `npm run check` e a CI da raiz não as instalam nem as executam (o eslint
da raiz ignora `tools/`). Quem só contribui com normas não precisa de Playwright nem de poppler.

Leia primeiro o [`HANDOFF.md`](HANDOFF.md): estado atual, decisões pendentes e armadilhas.

## Ferramentas

| Comando | O que faz | Escreve em arquivos? |
| --- | --- | --- |
| `npm run revisoes` | Lista o que falta de cada Revisão do CPC (lê `controle/revisoes-do-cpc.json`) | não |
| `npm run smoke` | Abre o site num navegador (Playwright), nos dois temas: sem erro de console/404, item ativo da sidebar, botão de revogados, busca por teclado, contraste real, celular e tabelas (bordas na coluna de texto, cabeçalho à esquerda, célula curta numa linha) | não |
| `fonte.mjs` (módulo) | De onde vem cada norma: caminho no site, família e PDF. Precedência única em todas as ferramentas: `--pdf` > PDF achado na pasta; pasta = `--pdfs` > `PDF_DIR` > pasta padrão do Vault. | — |
| `node verificar-fidelidade.mjs <norma.md>` | Compara o PDF com o Markdown da norma, página a página, e classifica as divergências | não |
| `node verificar-fidelidade.mjs <norma.md> --por-pagina` / `--pagina N` | Só a contagem por página (sem explicação / explicadas), ou o relatório só de uma página; o código de saída continua o da norma inteira. |
| `node verificar-fidelidade.mjs --familia CPCs` / `--tudo` / `--revisados` | O mesmo em lote, com resumo por família | não |
| `node verificar-fidelidade.mjs <norma.md \| --revisados> --registrar` | Grava a proveniência do PDF (arquivo, hash, data, revisão, nº sem explicação) em `controle/revisoes.json`; avisa se o PDF mudou | sim, `controle/revisoes.json` |
| `node aceitar.mjs <norma.md> --motivo "…" [--pagina N] [--contendo "palavra"]` | Mostra as divergências sem explicação que passam no filtro como aceitas, com o texto exato que o verificador vê Com `--gravar`, grava também a conferência recalculada (não precisa de `--registrar` depois). | só com `--gravar` (`controle/revisoes.json`) |
| `node cabecalho.mjs <norma.md>` | Monta o resumo do `standard-header` pela p.1 do PDF (Comitê · tipo · Correlação com a norma internacional em negrito) e confere o código do título | só com `--gravar` (só o resumo) |
| `node historico.mjs <norma.md>` | Mede cada versão da norma no git contra o PDF (palavras, similaridade, sem explicação), acompanhando renomeações | não |
| `node tachados.mjs <norma.md \| arquivo.pdf>` | Lista as linhas do PDF com texto riscado (palavra com traço contínuo no meio da caixa, na imagem da página) | não |
| `node marcas-revisao.mjs <revisao.pdf> [--paginas 2-10] [--tudo]` | Documento de Revisão do CPC: mostra o que sai (tachado, `[-…-]`) e o que entra (sublinhado, `{+…+}`), linha a linha. Sublinhado é o traço logo abaixo das letras que começa e termina junto de palavras (borda de tabela não conta). Marca dentro da palavra (uma letra) e traço curto em número escapam: confira na imagem | não |
| `node marcas-revisao.mjs <revisao.pdf> --auditar <norma.md> [--secao "CPC 04"] [--data "10 de outubro"]` | Auditoria da Revisão incorporada: acha a seção da norma no documento; todo sublinhado tem de estar no texto em vigor (fora de `<del>` e das notas da Revisão), e nenhum tachado de 4+ palavras pode seguir em vigor no mesmo contexto. Sai 1 se faltar algo. Compara palavras: pontuação, só na imagem. `--secao` sozinho imprime a seção. |
| `revisoes/aplicar.py` | Biblioteca para aplicar uma Revisão (Python): `Revisao(28, 'r28-tudo.txt', data=…)` dá o texto novo/antigo de um trecho; `Normas(r)` faz `alterar`/`depois`/`ref` com trava e mostra o diff antes de gravar. Testes: `python3 -m unittest discover -s revisoes`. |
| `node conferir-tachados.mjs <norma.md>` | Liga cada palavra do Markdown à do PDF e aponta linha tachada sem `<del>`, `<del>` a mais e casos mistos Com `--gravar`, registra também o total de `<del>` em `tachados` no controle. | só com `--gravar` (põe `<del>` nas linhas inteiras) |
| `node estruturar.mjs <norma.md> --passo termos,sumario,alineas,emendadas,itens,cortados,emendar,notas,tachados [--notas 1,2] [--linhas N,M]` | Passos de estrutura repetitivos da norma crua do Docling (funções puras, testadas) | só com `--gravar` |
| `node tabelas.mjs <norma.md> [--pagina N]` | Por que a conta de uma tabela não fecha: o que sobra de cada lado | não |
| `node concluir.mjs <norma.md>` | Fecha a norma: confere contra o PDF, conta os `<del>` e roda o lint como se ela já estivesse concluída; só se passar, grava (conferência com impressão do Markdown, `tachados`, `revisados`) pelo estado editorial e regenera a lista-mestra. Recusando, lista o que falta e não grava nada. Não faz commit. | sim, `controle/revisoes.json` e a lista-mestra |
| `node verificar-fidelidade.mjs --tudo --base acervo-base.json [--atualizar-base]` | Compara o acervo com a base salva: reprova se alguma norma piorar ou se uma comparação truncada ficar sem divergência. Use a cada mudança no verificador | só a base, com `--atualizar-base` |
| `node limpar-marcadores.mjs <norma.md>` | Classifica os `<!-- image -->` (logo ou figura) e mostra o que sairia | só com `--gravar` |
| `npm run foto -- CPCs/CPC_00 "trecho" ... [--ocorrencia N]` | Fotografa o topo da página e cada trecho pedido (precisa do servidor na 8765); avisa erro de console, 404 e trecho não achado | só as fotos (`--saida`, padrão `./fotos`) |
| `npm run mutar -- mutacoes/<arquivo>.json` | Teste de mutação: planta um defeito por vez e confere que o teste reprova; um defeito que sobrevive é teste que falta. Cada rodada tem limite de tempo (`"tempo"` no JSON, padrão 120 s; mutação que trava conta como pega) e o grupo de processos do teste é encerrado junto | restaura sempre o arquivo |
| `githooks/` | Hooks locais (ativos via `core.hooksPath`): sem commit direto na `main`; mensagem com cara de código é recusada; depois roda o `pre-commit` do repositório. |
| `npm test` | Testes das ferramentas (os de integração usam os PDFs reais do CPC 02 e do CPC 29 e são pulados sem eles; `mutacoes.test.mjs` acusa mutação plantada ou velha; tempo-limite de 120 s por teste) | não |

O verificador explica sozinho, sem mudar o que conta como palavra: rodapé/cabeçalho repetido (linha que aparece em metade das páginas ou mais, na maioria delas na borda; "(a)" repetido no meio da página é texto) e número de página na borda; bloco "Termos de uso"/"Notice"; chamada de nota `palavra<sup>1</sup>` (lida colada, como o PDF extrai); trecho que reaparece idêntico perto dali (até 100 palavras; até 400 se tiver 5 palavras ou mais, ou se for número de item com letra, como "B18", que o PDF lê na margem), inteiro, em pedaços na mesma ordem ou como parte de um acréscimo cujo resto também se explica ("mudou de lugar"); número de milhar truncado pelo conversor (`1.320` → `1.32`, classe "número truncado", reparo seguro); e divergências dentro de tabelas (HTML ou Markdown; também um trecho só do PDF até 15 palavras antes ou depois da tabela, e duas tabelas vizinhas somadas, quando a conta estrita não fecha) quando os dois lados têm exatamente as mesmas palavras (a ordem de leitura do PDF em tabelas é outra). Nada disso prova que cada célula está na coluna certa: isso se confere olhando. O resto vem de `divergencias_aceitas` em `controle/revisoes.json` ou fica "sem explicação".

As listas de mutação ficam em `mutacoes/` (`explicacoes.json` para o verificador, `lint-normas.json` para as regras do lint do repositório, `ferramentas.json` para `aceitar` e `cabecalho`, `tachados.json` para o detector e a conferência de tachados, `guarda.json` para o guarda do repositório; `ferramentas.json` também cobre `estruturar`, `tabelas`, `concluir`, `base` e a proveniência). Ao mexer numa dessas regras, acrescente a mutação e rode.

Módulos: `proveniencia.mjs` (ticket 09), `repo.mjs` (acha o repositório e carrega dele a regra de palavras e o normalizador),
`poppler.mjs` (adaptador fino do `pdftotext`/`pdfimages`), `fidelidade.mjs` (núcleo do verificador),
`lote.mjs` (lote), `marcadores.mjs` (classificação de marcadores).

## Instalação

```sh
npm install
npx playwright install chromium     # uma vez
```

Variáveis: `SITE_DIR` (repositório; padrão a pasta acima de `tools/`, depois `../wikistandards-t01`),
`PDF_DIR` (PDFs; padrão a pasta do Vault), `CHROMIUM_PATH` (Chromium já instalado).
Specs e tickets: `specs/` e `.scratch/`.

## MAX_D (norma grande)

`MAX_D=30000 node verificar-fidelidade.mjs <norma.md>` (também em `limpar-marcadores.mjs` e `concluir.mjs`): o limite padrão de diferenças é 4000 e estoura em norma de ~100 mil palavras (PME). Ver HANDOFF seção 8.
