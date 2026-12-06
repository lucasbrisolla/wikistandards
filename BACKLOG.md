# Backlog

Ideias em aberto para o site `Wiki Standards`: consulta, catálogo e fontes. Não há ordem nem prazo; o trabalho em andamento fica em outros lugares:

- formatação e revisão norma a norma: [`LISTA-MESTRA-ESCOPO-EDITORIAL.md`](LISTA-MESTRA-ESCOPO-EDITORIAL.md) (o padrão e o planejamento por família estão em [`CONTROLE-EDITORIAL.md`](CONTROLE-EDITORIAL.md));
- verificações automáticas: `npm run check` ([`CONTRIBUTING.md`](CONTRIBUTING.md)).

## Busca e navegação

- [ ] Revisar a barra de busca no tema escuro para garantir aderência completa à paleta da página.
- [ ] Refinar a busca para priorizar código exato, título e equivalências.
- [ ] Deixar os resultados mais contextuais, no estilo `DocSearch`, com tipo, trecho e página de origem.
- [ ] Estados vazios melhores na busca, com sugestões quando não houver correspondência direta.
- [ ] Considerar uma versão móvel própria da busca.
- [ ] Definir uma profundidade-padrão da TOC da direita para normas longas.
- [ ] Documentar o fluxo de atualização do índice de busca e a validação cruzada com `_sidebar.md`.

## Páginas e catálogo

- [ ] Página de siglas (`CPC`, `ICPC`, `NBC TG`, `NBC TA`, `ITG`, `CTG`, `IFRS`).
- [ ] Metadados discretos em páginas-chave (`Família`, `IFRS correlata`, `Atualizado em`) e links relacionados ao fim das consultas.
- [ ] Página curta de metodologia sobre como as equivalências foram organizadas.
- [ ] Destacar normas mais procuradas na home ou nas consultas por família.
- [ ] Normalizar a indicação de revisão no `cpc-map.md` e nas equivalências, para a versão vigente aparecer de modo consistente.
- [ ] Esclarecer o papel das páginas de família (`families/*.md`) frente aos mapas do catálogo.
- [ ] Avaliar uma coluna de `status` ou `escopo` no `standards-index.md` para famílias históricas, revogadas ou pendentes.
- [ ] Avaliar mover `ey-good-group-regulacao-contabil-brasileira.md` para uma área de apoio, fora do índice principal.
- [ ] Estudar referências de UX (`MDN`, `LII Cornell`, `EUR-Lex`, `NIST`) para status, vigência, histórico e topo editorial.

## Fontes

- [ ] Taxonomia explícita de `tipo de fonte`: `norma`, `interpretação`, `equivalência`, `regulação setorial`, `apoio editorial`.
- [ ] Avaliar `IFRS Accounting Standards` como família ou trilha separada.
- [ ] Avaliar materiais da `IFRS Foundation` (`IFRS Sustainability Disclosure Standards`, `Management Commentary`), definindo se entram como norma, apoio ou consulta externa.
- [ ] Avaliar reguladores brasileiros (`CVM` e outros), só com separação clara entre norma, ato regulatório e apoio.
- [ ] Avaliar `pdf-inspector` para classificar PDFs e gerar Markdown preliminar, mantendo conferência visual e revisão humana nos casos de baixa confiabilidade.
