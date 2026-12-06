# Consultar as normas (para agentes)

Leia isto antes de citar ou aplicar uma norma deste repositório. As regras de edição estão no `AGENTS.md`; aqui só vale a leitura.

## 1. Confira se a norma foi revisada

O texto de cada norma foi extraído de PDF. Só as **concluídas** foram conferidas palavra a palavra contra o PDF. As demais podem ter palavra partida, número truncado ou item fora do lugar.

| Família | Pasta | Estado |
|---|---|---|
| CPC, ICPC | `normas/CPCs/`, `normas/ICPCs/` | todas concluídas |
| NBC TA/CTA, NBC TG/ITG/CTG/OTG, NBC TI | `normas/NBC_TA_CTA/`, `normas/NBC_TG_ITG_CTG_OTG/`, `normas/NBC_TI/` | **extração bruta, sem revisão** |

**Comece por [`normas/INDEX.json`](../normas/INDEX.json):** uma entrada por norma, com `arquivo`, `codigo`, `titulo`, `estado` (`concluida`, `revisada-com-pendencia` ou `bruta`), `trechos_revogados` e as `revisoes_do_cpc` incorporadas, cada uma com a vigência. Para as normas brutas o `titulo` é `null`; use o catálogo. A lista legível está em [`LISTA-MESTRA-ESCOPO-EDITORIAL.md`](../LISTA-MESTRA-ESCOPO-EDITORIAL.md). Para uma NBC TG que tem CPC equivalente, prefira o CPC (veja `catalogo/equivalencias-cpc-nbc-ifrs.md`): o conteúdo técnico costuma ser o mesmo e o do CPC é o revisado.

## 2. Como ler o texto

- **`<del>…</del>` é texto que saiu**: revogado ou substituído por uma Revisão do CPC. O texto que vale é o que **não** está em `<del>`.
- **"(Alterado pela Revisão …)" e "(Incluído pela Revisão …)"** no fim do item dizem de onde veio a redação em vigor. O texto antigo fica em `<del>` logo acima.
- **Revisões que ainda não vigoram:** a Revisão nº 28 (CPC 51, vigência 2027) já está incorporada em todas as normas afetadas, mas só passa a valer quando a entidade aplicar o CPC 51, cuja vigência fixam os órgãos reguladores; até lá, o CPC 26 segue valendo. O item de vigência de cada norma afetada diz isso. Antes de afirmar o que "vale hoje", leia o item de "Data de vigência" da norma e a nota "Aviso do wiki" quando houver (por exemplo, no `CPC_26.md`).
- **Estrutura:** cada norma abre com um cabeçalho (código, título e correlação IFRS) e uma tabela **Sumário** com as faixas de itens. Os itens começam por número e ponto no início da linha (`28.`, `B4.1.2A.`). Alíneas são `(a)`, `(b)` em lista.
- **Erros do próprio documento são reproduzidos.** Uma frase estranha pode estar assim no original; confira o PDF antes de "corrigir".

## 3. Onde achar

- Por código ou título: filtre `normas/INDEX.json`, ou abra `normas/CPCs/CPC_NN.md`, `normas/ICPCs/ICPC_NN.md`; as NBC têm o nome da própria norma, por exemplo `NBCTG47.md`, `ITG10.md`, `NBCCTA02.md`.
- Por assunto ou equivalência: [`catalogo/`](../catalogo/): `cpc-map.md`, `icpc-map.md`, `nbc-tg-itg-ctg-map.md`, `nbc-ta-cta-map.md` e `equivalencias-cpc-nbc-ifrs.md` (CPC ↔ NBC TG ↔ IFRS).
- Visão geral do acervo: `catalogo/standards-index.md`.

## 4. Como citar

Cite família, número da norma e número do item (por exemplo, "CPC 48, item 5.7.2"). O texto aqui reproduz o oficial, mas **não é a fonte oficial**: para qualquer resposta que alguém vá usar, indique também o PDF do CPC ou do CFC. Os textos normativos têm direitos de terceiros; leia o [`NOTICE.md`](../NOTICE.md) antes de redistribuí-los.
