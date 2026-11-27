# Lista-Mestra do Escopo Editorial

> Arquivo **gerado** por `node scripts/gerar-lista-mestra.mjs`. Não edite à mão.

Controle operacional da formatação editorial dos arquivos Markdown do repositório `wikistandards`.

Um item é `[x]` quando as três condições valem:

1. o arquivo consta em `revisados` em [`controle/revisoes.json`](controle/revisoes.json), ou seja, foi conferido contra o PDF;
2. o arquivo passa em todas as regras de erro de `scripts/lint-normas.mjs` (inclusive ter a proveniência do PDF registrada);
3. a última conferência contra o PDF não deixou divergência sem explicação (`sem_explicacao: 0` em `proveniencia`), ou a norma não tem PDF (`"sem fonte"`).

Itens `[ ]` mostram o que falta: `não revisado`, `regrediu` (revisado, mas falha no lint), `divergente do PDF` (revisado, mas com divergência sem explicação) e as regras que falham.
O [`CONTROLE-EDITORIAL.md`](CONTROLE-EDITORIAL.md) registra o padrão e o planejamento.

As contagens de palavras são estimativas (palavras separadas por espaço) e servem para dimensionar esforço.

## Resumo por família

| Família | Qtde. | Concluídos | Situação |
|---|---:|---:|---|
| CPCs | 53 | 2 | Em andamento |
| ICPCs | 23 | 17 | Em andamento |
| NBC TA/CTA | 68 | 0 | Não iniciado |
| NBC TG/ITG/CTG/OTG | 70 | 0 | Não iniciado |
| NBC TI | 1 | 0 | Não iniciado |
| **Total** | **215** | **19** | |

## Normas CPC

- [x] `normas/CPCs/CPC_00.md` — `30.172` palavras
- [ ] `normas/CPCs/CPC_01.md` — `22.184` palavras — não revisado: cabecalho, boilerplate, alinea-quebrada
- [ ] `normas/CPCs/CPC_02.md` — `11.415` palavras — divergente do PDF: 7 divergência(s) sem explicação contra o PDF (conferido em 2026-11-27)
- [ ] `normas/CPCs/CPC_03.md` — `9.937` palavras — divergente do PDF: 71 divergência(s) sem explicação contra o PDF (conferido em 2026-11-27)
- [ ] `normas/CPCs/CPC_04.md` — `18.344` palavras — divergente do PDF: 17 divergência(s) sem explicação contra o PDF (conferido em 2026-11-27)
- [ ] `normas/CPCs/CPC_05.md` — `5.523` palavras — divergente do PDF: 17 divergência(s) sem explicação contra o PDF (conferido em 2026-11-27)
- [ ] `normas/CPCs/CPC_06.md` — `18.346` palavras — divergente do PDF: 17 divergência(s) sem explicação contra o PDF (conferido em 2026-11-27)
- [ ] `normas/CPCs/CPC_07.md` — `4.193` palavras — divergente do PDF: 5 divergência(s) sem explicação contra o PDF (conferido em 2026-11-27)
- [ ] `normas/CPCs/CPC_08.md` — `6.461` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/CPCs/CPC_09.md` — `11.702` palavras — não revisado: cabecalho, alinea-quebrada, sumario-sem-heading
- [ ] `normas/CPCs/CPC_10.md` — `19.996` palavras — não revisado: cabecalho, boilerplate, alinea-quebrada, sumario-sem-heading
- [ ] `normas/CPCs/CPC_11.md` — `18.742` palavras — não revisado: cabecalho, alinea-quebrada, sumario-sem-heading
- [ ] `normas/CPCs/CPC_12.md` — `10.900` palavras — não revisado: cabecalho, alinea-quebrada
- [x] `normas/CPCs/CPC_13.md` — `5.810` palavras
- [ ] `normas/CPCs/CPC_14.md` — `24.853` palavras — não revisado: cabecalho, sumario-sem-heading
- [ ] `normas/CPCs/CPC_15.md` — `37.660` palavras — não revisado: cabecalho, boilerplate, alinea-quebrada, sumario-sem-heading
- [ ] `normas/CPCs/CPC_16.md` — `4.784` palavras — divergente do PDF: 5 divergência(s) sem explicação contra o PDF (conferido em 2026-11-27)
- [ ] `normas/CPCs/CPC_17.md` — `5.545` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/CPCs/CPC_18.md` — `6.123` palavras — divergente do PDF: 6 divergência(s) sem explicação contra o PDF (conferido em 2026-11-27)
- [ ] `normas/CPCs/CPC_19.md` — `16.860` palavras — não revisado: cabecalho, boilerplate, alinea-quebrada, sumario-sem-heading
- [ ] `normas/CPCs/CPC_20.md` — `2.374` palavras — divergente do PDF: 4 divergência(s) sem explicação contra o PDF (conferido em 2026-11-27)
- [ ] `normas/CPCs/CPC_21.md` — `11.169` palavras — não revisado: cabecalho, alinea-quebrada, sumario-sem-heading
- [ ] `normas/CPCs/CPC_22.md` — `5.857` palavras — divergente do PDF: 17 divergência(s) sem explicação contra o PDF (conferido em 2026-11-27)
- [ ] `normas/CPCs/CPC_23.md` — `6.300` palavras — não revisado: cabecalho, boilerplate, alinea-quebrada, sumario-sem-heading
- [ ] `normas/CPCs/CPC_24.md` — `2.720` palavras — divergente do PDF: 5 divergência(s) sem explicação contra o PDF (conferido em 2026-11-27)
- [ ] `normas/CPCs/CPC_25.md` — `12.157` palavras — não revisado: cabecalho, boilerplate, alinea-quebrada, sumario-sem-heading
- [ ] `normas/CPCs/CPC_26.md` — `23.950` palavras — não revisado: cabecalho, boilerplate, alinea-quebrada, sumario-sem-heading
- [ ] `normas/CPCs/CPC_27.md` — `9.260` palavras — divergente do PDF: 7 divergência(s) sem explicação contra o PDF (conferido em 2026-11-27)
- [ ] `normas/CPCs/CPC_28.md` — `12.895` palavras — não revisado: cabecalho, boilerplate, alinea-quebrada, sumario-sem-heading
- [ ] `normas/CPCs/CPC_29.md` — `5.506` palavras — divergente do PDF: 79 divergência(s) sem explicação contra o PDF (conferido em 2026-11-27)
- [ ] `normas/CPCs/CPC_30.md` — `10.293` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/CPCs/CPC_31.md` — `10.906` palavras — não revisado: cabecalho, boilerplate, alinea-quebrada, sumario-sem-heading
- [ ] `normas/CPCs/CPC_32.md` — `30.711` palavras — não revisado: cabecalho, boilerplate, alinea-quebrada, sumario-sem-heading
- [ ] `normas/CPCs/CPC_33.md` — `20.876` palavras — não revisado: cabecalho, boilerplate, alinea-quebrada, sumario-sem-heading
- [ ] `normas/CPCs/CPC_35.md` — `3.587` palavras — divergente do PDF: 5 divergência(s) sem explicação contra o PDF (conferido em 2026-11-27)
- [ ] `normas/CPCs/CPC_36.md` — `24.438` palavras — não revisado: cabecalho, boilerplate, alinea-quebrada
- [ ] `normas/CPCs/CPC_37.md` — `30.440` palavras — não revisado: cabecalho, boilerplate, alinea-quebrada, sumario-sem-heading
- [ ] `normas/CPCs/CPC_38.md` — `52.512` palavras — não revisado: cabecalho, alinea-quebrada, sumario-sem-heading
- [ ] `normas/CPCs/CPC_39.md` — `19.578` palavras — não revisado: cabecalho, boilerplate, alinea-quebrada, sumario-sem-heading
- [ ] `normas/CPCs/CPC_40.md` — `28.004` palavras — não revisado: cabecalho, alinea-quebrada, sumario-sem-heading
- [ ] `normas/CPCs/CPC_41.md` — `24.311` palavras — não revisado: cabecalho, boilerplate, alinea-quebrada, sumario-sem-heading
- [ ] `normas/CPCs/CPC_42.md` — `2.980` palavras — divergente do PDF: 8 divergência(s) sem explicação contra o PDF (conferido em 2026-11-27)
- [ ] `normas/CPCs/CPC_43.md` — `2.654` palavras — divergente do PDF: 8 divergência(s) sem explicação contra o PDF (conferido em 2026-11-27)
- [ ] `normas/CPCs/CPC_44.md` — `1.558` palavras — divergente do PDF: 3 divergência(s) sem explicação contra o PDF (conferido em 2026-11-27)
- [ ] `normas/CPCs/CPC_45.md` — `7.687` palavras — divergente do PDF: 6 divergência(s) sem explicação contra o PDF (conferido em 2026-11-27)
- [ ] `normas/CPCs/CPC_46.md` — `31.163` palavras — não revisado: cabecalho, boilerplate, alinea-quebrada
- [ ] `normas/CPCs/CPC_47.md` — `25.711` palavras — não revisado: cabecalho, boilerplate, alinea-quebrada
- [ ] `normas/CPCs/CPC_48.md` — `77.351` palavras — não revisado: cabecalho, boilerplate
- [ ] `normas/CPCs/CPC_49.md` — `3.845` palavras — divergente do PDF: 21 divergência(s) sem explicação contra o PDF (conferido em 2026-11-27)
- [ ] `normas/CPCs/CPC_50.md` — `40.427` palavras — não revisado: cabecalho, boilerplate, alinea-quebrada, sumario-sem-heading
- [ ] `normas/CPCs/CPC_51.md` — `28.325` palavras — divergente do PDF: 259 divergência(s) sem explicação contra o PDF (conferido em 2026-11-27)
- [ ] `normas/CPCs/CPC_LIQUIDAÇAO.md` — `8.691` palavras — divergente do PDF: 173 divergência(s) sem explicação contra o PDF (conferido em 2026-11-27)
- [ ] `normas/CPCs/CPC_PME.md` — `103.394` palavras — não revisado: cabecalho

## Normas ICPC

- [x] `normas/ICPCs/ICPC_01.md` — `9.204` palavras
- [ ] `normas/ICPCs/ICPC_02.md` — `2.397` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/ICPCs/ICPC_03.md` — `6.687` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/ICPCs/ICPC_04.md` — `1.401` palavras — não revisado: cabecalho
- [ ] `normas/ICPCs/ICPC_05.md` — `1.489` palavras — não revisado: cabecalho, alinea-quebrada, sumario-sem-heading
- [ ] `normas/ICPCs/ICPC_06.md` — `4.804` palavras — não revisado: cabecalho, alinea-quebrada, sumario-sem-heading
- [x] `normas/ICPCs/ICPC_07.md` — `1.911` palavras
- [x] `normas/ICPCs/ICPC_08.md` — `2.274` palavras
- [x] `normas/ICPCs/ICPC_09.md` — `15.529` palavras
- [x] `normas/ICPCs/ICPC_10.md` — `5.385` palavras
- [ ] `normas/ICPCs/ICPC_11.md` — `2.876` palavras — não revisado: cabecalho, alinea-quebrada
- [x] `normas/ICPCs/ICPC_12.md` — `2.807` palavras
- [x] `normas/ICPCs/ICPC_13.md` — `1.394` palavras
- [x] `normas/ICPCs/ICPC_14.md` — `3.579` palavras
- [x] `normas/ICPCs/ICPC_15.md` — `914` palavras
- [x] `normas/ICPCs/ICPC_16.md` — `1.215` palavras
- [x] `normas/ICPCs/ICPC_17.md` — `945` palavras
- [x] `normas/ICPCs/ICPC_18.md` — `2.097` palavras
- [x] `normas/ICPCs/ICPC_19.md` — `2.266` palavras
- [x] `normas/ICPCs/ICPC_20.md` — `3.947` palavras
- [x] `normas/ICPCs/ICPC_21.md` — `1.005` palavras
- [x] `normas/ICPCs/ICPC_22.md` — `1.830` palavras
- [x] `normas/ICPCs/ICPC_23.md` — `628` palavras

## Normas NBC TA/CTA

- [ ] `normas/NBC_TA_CTA/NBCCTA02.md` — `6.500` palavras — não revisado: cabecalho, alinea-quebrada, sumario-sem-heading
- [ ] `normas/NBC_TA_CTA/NBCCTA03.md` — `6.955` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TA_CTA/NBCCTA04.md` — `5.832` palavras — não revisado: cabecalho, alinea-quebrada, sumario-sem-heading
- [ ] `normas/NBC_TA_CTA/NBCCTA05.md` — `1.669` palavras — não revisado: cabecalho
- [ ] `normas/NBC_TA_CTA/NBCCTA06.md` — `990` palavras — não revisado: cabecalho
- [ ] `normas/NBC_TA_CTA/NBCCTA07.md` — `1.564` palavras — não revisado: cabecalho
- [ ] `normas/NBC_TA_CTA/NBCCTA08.md` — `2.999` palavras — não revisado: cabecalho, alinea-quebrada, sumario-sem-heading
- [ ] `normas/NBC_TA_CTA/NBCCTA11.md` — `420` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TA_CTA/NBCCTA12.md` — `3.984` palavras — não revisado: cabecalho, alinea-quebrada, sumario-sem-heading
- [ ] `normas/NBC_TA_CTA/NBCCTA13.md` — `2.452` palavras — não revisado: cabecalho
- [ ] `normas/NBC_TA_CTA/NBCCTA14.md` — `1.110` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TA_CTA/NBCCTA15.md` — `1.489` palavras — não revisado: cabecalho
- [ ] `normas/NBC_TA_CTA/NBCCTA16.md` — `4.073` palavras — não revisado: cabecalho, alinea-quebrada, sumario-sem-heading
- [ ] `normas/NBC_TA_CTA/NBCCTA17.md` — `1.362` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TA_CTA/NBCCTA18.md` — `11.571` palavras — não revisado: cabecalho, alinea-quebrada, sumario-sem-heading
- [ ] `normas/NBC_TA_CTA/NBCCTA19.md` — `1.793` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TA_CTA/NBCCTA21.md` — `8.038` palavras — não revisado: cabecalho
- [ ] `normas/NBC_TA_CTA/NBCCTA22.md` — `2.319` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TA_CTA/NBCCTA23.md` — `10.699` palavras — não revisado: cabecalho, alinea-quebrada, sumario-sem-heading
- [ ] `normas/NBC_TA_CTA/NBCCTA24.md` — `2.731` palavras — não revisado: cabecalho, alinea-quebrada, sumario-sem-heading
- [ ] `normas/NBC_TA_CTA/NBCCTA25.md` — `18.182` palavras — não revisado: cabecalho, alinea-quebrada, sumario-sem-heading
- [ ] `normas/NBC_TA_CTA/NBCCTA26.md` — `2.601` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TA_CTA/NBCCTA27.md` — `4.354` palavras — não revisado: cabecalho
- [ ] `normas/NBC_TA_CTA/NBCCTA28.md` — `2.293` palavras — não revisado: cabecalho
- [ ] `normas/NBC_TA_CTA/NBCCTA29.md` — `5.278` palavras — não revisado: cabecalho, sumario-sem-heading
- [ ] `normas/NBC_TA_CTA/NBCCTA30.md` — `16.640` palavras — não revisado: cabecalho, alinea-quebrada, sumario-sem-heading
- [ ] `normas/NBC_TA_CTA/NBCCTA31.md` — `6.381` palavras — não revisado: cabecalho, alinea-quebrada, sumario-sem-heading
- [ ] `normas/NBC_TA_CTA/NBCCTA32.md` — `4.526` palavras — não revisado: cabecalho
- [ ] `normas/NBC_TA_CTA/NBCCTA33.md` — `10.177` palavras — não revisado: cabecalho, alinea-quebrada, sumario-sem-heading
- [ ] `normas/NBC_TA_CTA/NBCCTA34.md` — `10.199` palavras — não revisado: cabecalho, sumario-sem-heading
- [ ] `normas/NBC_TA_CTA/NBCCTA35.md` — `3.447` palavras — não revisado: cabecalho, alinea-quebrada, sumario-sem-heading
- [ ] `normas/NBC_TA_CTA/NBCTA200(R1).md` — `12.762` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TA_CTA/NBCTA210(R1).md` — `12.221` palavras — não revisado: cabecalho, alinea-quebrada, sumario-sem-heading
- [ ] `normas/NBC_TA_CTA/NBCTA220(R3).md` — `19.645` palavras — não revisado: cabecalho, alinea-quebrada, sumario-sem-heading
- [ ] `normas/NBC_TA_CTA/NBCTA230(R1).md` — `6.076` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TA_CTA/NBCTA240(R1).md` — `17.013` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TA_CTA/NBCTA250.md` — `7.900` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TA_CTA/NBCTA260(R2).md` — `12.193` palavras — não revisado: cabecalho, alinea-quebrada, sumario-sem-heading
- [ ] `normas/NBC_TA_CTA/NBCTA265.md` — `4.616` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TA_CTA/NBCTA300(R1).md` — `6.233` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TA_CTA/NBCTA315(R2).md` — `46.097` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TA_CTA/NBCTA320(R1).md` — `4.988` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TA_CTA/NBCTA330(R1).md` — `14.464` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TA_CTA/NBCTA402.md` — `11.275` palavras — não revisado: cabecalho, alinea-quebrada, sumario-sem-heading
- [ ] `normas/NBC_TA_CTA/NBCTA450(R1).md` — `7.740` palavras — não revisado: cabecalho, alinea-quebrada, sumario-sem-heading
- [ ] `normas/NBC_TA_CTA/NBCTA500(R1).md` — `11.320` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TA_CTA/NBCTA501.md` — `3.939` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TA_CTA/NBCTA505.md` — `4.242` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TA_CTA/NBCTA510(R1).md` — `8.859` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TA_CTA/NBCTA520.md` — `3.006` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TA_CTA/NBCTA530.md` — `5.462` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TA_CTA/NBCTA540(R2).md` — `27.635` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TA_CTA/NBCTA550.md` — `10.513` palavras — não revisado: cabecalho, alinea-quebrada, sumario-sem-heading
- [ ] `normas/NBC_TA_CTA/NBCTA560(R1).md` — `5.292` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TA_CTA/NBCTA570.md` — `9.936` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TA_CTA/NBCTA580(R1).md` — `7.242` palavras — não revisado: cabecalho, alinea-quebrada, sumario-sem-heading
- [ ] `normas/NBC_TA_CTA/NBCTA600(R2).md` — `30.610` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TA_CTA/NBCTA610.md` — `8.772` palavras — não revisado: cabecalho, alinea-quebrada, sumario-sem-heading
- [ ] `normas/NBC_TA_CTA/NBCTA620.md` — `7.099` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TA_CTA/NBCTA700.md` — `22.720` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TA_CTA/NBCTA701.md` — `9.991` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TA_CTA/NBCTA705.md` — `10.209` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TA_CTA/NBCTA706.md` — `5.791` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TA_CTA/NBCTA710(R1).md` — `15.170` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TA_CTA/NBCTA720.md` — `17.060` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TA_CTA/NBCTA800.md` — `8.360` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TA_CTA/NBCTA805.md` — `10.129` palavras — não revisado: cabecalho, alinea-quebrada, sumario-sem-heading
- [ ] `normas/NBC_TA_CTA/NBCTA810.md` — `9.360` palavras — não revisado: cabecalho, alinea-quebrada

## Normas NBC TG/ITG/CTG/OTG

- [ ] `normas/NBC_TG_ITG_CTG_OTG/CTG01.md` — `4.062` palavras — não revisado: cabecalho, alinea-quebrada, sumario-sem-heading
- [ ] `normas/NBC_TG_ITG_CTG_OTG/CTG04.md` — `5.012` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TG_ITG_CTG_OTG/CTG05.md` — `15.375` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TG_ITG_CTG_OTG/CTG06.md` — `6.278` palavras — não revisado: cabecalho, alinea-quebrada, sumario-sem-heading
- [ ] `normas/NBC_TG_ITG_CTG_OTG/CTG07(R1).md` — `5.952` palavras — não revisado: cabecalho
- [ ] `normas/NBC_TG_ITG_CTG_OTG/CTG08.md` — `3.038` palavras — não revisado: cabecalho
- [ ] `normas/NBC_TG_ITG_CTG_OTG/CTG09.md` — `14.880` palavras — não revisado: cabecalho, sumario-sem-heading
- [ ] `normas/NBC_TG_ITG_CTG_OTG/CTG10.md` — `12.074` palavras — não revisado: cabecalho, alinea-quebrada, sumario-sem-heading
- [ ] `normas/NBC_TG_ITG_CTG_OTG/ITG01(R1).md` — `17.529` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TG_ITG_CTG_OTG/ITG07(R1).md` — `2.335` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TG_ITG_CTG_OTG/ITG08.md` — `2.344` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TG_ITG_CTG_OTG/ITG09(R1).md` — `16.949` palavras — não revisado: cabecalho, alinea-quebrada, sumario-sem-heading
- [ ] `normas/NBC_TG_ITG_CTG_OTG/ITG10.md` — `5.688` palavras — não revisado: cabecalho, alinea-quebrada, sumario-sem-heading
- [ ] `normas/NBC_TG_ITG_CTG_OTG/ITG12.md` — `3.079` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TG_ITG_CTG_OTG/ITG13(R2).md` — `2.153` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TG_ITG_CTG_OTG/ITG15.md` — `1.089` palavras — não revisado: cabecalho
- [ ] `normas/NBC_TG_ITG_CTG_OTG/ITG16(R2).md` — `2.208` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TG_ITG_CTG_OTG/ITG17.md` — `1.050` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TG_ITG_CTG_OTG/ITG18.md` — `2.241` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TG_ITG_CTG_OTG/ITG19.md` — `2.383` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TG_ITG_CTG_OTG/ITG20.md` — `4.243` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TG_ITG_CTG_OTG/ITG21.md` — `1.128` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TG_ITG_CTG_OTG/ITG22.md` — `1.970` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TG_ITG_CTG_OTG/ITG23.md` — `748` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TG_ITG_CTG_OTG/NBCTG01(R4).md` — `24.476` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TG_ITG_CTG_OTG/NBCTG02(R3).md` — `11.795` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TG_ITG_CTG_OTG/NBCTG03(R3).md` — `10.201` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TG_ITG_CTG_OTG/NBCTG04(R4).md` — `18.648` palavras — não revisado: cabecalho, alinea-quebrada, sumario-sem-heading
- [ ] `normas/NBC_TG_ITG_CTG_OTG/NBCTG05(R3).md` — `6.801` palavras — não revisado: cabecalho, alinea-quebrada, sumario-sem-heading
- [ ] `normas/NBC_TG_ITG_CTG_OTG/NBCTG06(R3).md` — `18.260` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TG_ITG_CTG_OTG/NBCTG07(R2).md` — `4.788` palavras — não revisado: cabecalho, alinea-quebrada, sumario-sem-heading
- [ ] `normas/NBC_TG_ITG_CTG_OTG/NBCTG09(R1).md` — `11.880` palavras — não revisado: cabecalho, alinea-quebrada, sumario-sem-heading
- [ ] `normas/NBC_TG_ITG_CTG_OTG/NBCTG10(R3).md` — `23.273` palavras — não revisado: cabecalho, alinea-quebrada, sumario-sem-heading
- [ ] `normas/NBC_TG_ITG_CTG_OTG/NBCTG12(R1).md` — `3.986` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TG_ITG_CTG_OTG/NBCTG15(R4).md` — `36.782` palavras — não revisado: cabecalho, alinea-quebrada, sumario-sem-heading
- [ ] `normas/NBC_TG_ITG_CTG_OTG/NBCTG16(R2).md` — `5.090` palavras — não revisado: cabecalho, alinea-quebrada, sumario-sem-heading
- [ ] `normas/NBC_TG_ITG_CTG_OTG/NBCTG18(R4).md` — `6.303` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TG_ITG_CTG_OTG/NBCTG19(R2).md` — `18.909` palavras — não revisado: cabecalho, alinea-quebrada, sumario-sem-heading
- [ ] `normas/NBC_TG_ITG_CTG_OTG/NBCTG20(R2).md` — `3.769` palavras — não revisado: cabecalho, alinea-quebrada, sumario-sem-heading
- [ ] `normas/NBC_TG_ITG_CTG_OTG/NBCTG21(R4).md` — `20.725` palavras — não revisado: cabecalho, alinea-quebrada, sumario-sem-heading
- [ ] `normas/NBC_TG_ITG_CTG_OTG/NBCTG22(R2).md` — `6.735` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TG_ITG_CTG_OTG/NBCTG23(R2).md` — `5.864` palavras — não revisado: cabecalho, alinea-quebrada, sumario-sem-heading
- [ ] `normas/NBC_TG_ITG_CTG_OTG/NBCTG24(R2).md` — `3.403` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TG_ITG_CTG_OTG/NBCTG25(R2).md` — `11.895` palavras — não revisado: cabecalho, alinea-quebrada, sumario-sem-heading
- [ ] `normas/NBC_TG_ITG_CTG_OTG/NBCTG26(R5).md` — `31.367` palavras — não revisado: cabecalho, alinea-quebrada, sumario-sem-heading
- [ ] `normas/NBC_TG_ITG_CTG_OTG/NBCTG27(R4).md` — `9.861` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TG_ITG_CTG_OTG/NBCTG28(R4).md` — `13.423` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TG_ITG_CTG_OTG/NBCTG29(R2).md` — `7.902` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TG_ITG_CTG_OTG/NBCTG31(R4).md` — `12.493` palavras — não revisado: cabecalho, alinea-quebrada, sumario-sem-heading
- [ ] `normas/NBC_TG_ITG_CTG_OTG/NBCTG32(R4).md` — `28.459` palavras — não revisado: cabecalho, alinea-quebrada, sumario-sem-heading
- [ ] `normas/NBC_TG_ITG_CTG_OTG/NBCTG33(R2).md` — `20.687` palavras — não revisado: cabecalho, alinea-quebrada, sumario-sem-heading
- [ ] `normas/NBC_TG_ITG_CTG_OTG/NBCTG35(R2).md` — `5.855` palavras — não revisado: cabecalho, alinea-quebrada, sumario-sem-heading
- [ ] `normas/NBC_TG_ITG_CTG_OTG/NBCTG36(R3).md` — `31.522` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TG_ITG_CTG_OTG/NBCTG37(R5).md` — `31.710` palavras — não revisado: cabecalho, alinea-quebrada, sumario-sem-heading
- [ ] `normas/NBC_TG_ITG_CTG_OTG/NBCTG39(R5).md` — `20.789` palavras — não revisado: cabecalho, alinea-quebrada, sumario-sem-heading
- [ ] `normas/NBC_TG_ITG_CTG_OTG/NBCTG40(R3).md` — `40.779` palavras — não revisado: cabecalho, alinea-quebrada, sumario-sem-heading
- [ ] `normas/NBC_TG_ITG_CTG_OTG/NBCTG41(R2).md` — `24.939` palavras — não revisado: cabecalho, alinea-quebrada, sumario-sem-heading
- [ ] `normas/NBC_TG_ITG_CTG_OTG/NBCTG42.md` — `3.099` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TG_ITG_CTG_OTG/NBCTG43.md` — `2.868` palavras — não revisado: cabecalho
- [ ] `normas/NBC_TG_ITG_CTG_OTG/NBCTG44.md` — `1.643` palavras — não revisado: cabecalho, alinea-quebrada, sumario-sem-heading
- [ ] `normas/NBC_TG_ITG_CTG_OTG/NBCTG45(R3).md` — `9.643` palavras — não revisado: cabecalho, alinea-quebrada, sumario-sem-heading
- [ ] `normas/NBC_TG_ITG_CTG_OTG/NBCTG46(R2).md` — `31.063` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TG_ITG_CTG_OTG/NBCTG47.md` — `25.118` palavras — não revisado: cabecalho, alinea-quebrada, sumario-sem-heading
- [ ] `normas/NBC_TG_ITG_CTG_OTG/NBCTG48.md` — `75.631` palavras — não revisado: cabecalho, sumario-sem-heading
- [ ] `normas/NBC_TG_ITG_CTG_OTG/NBCTG49.md` — `3.880` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TG_ITG_CTG_OTG/NBCTG50.md` — `40.378` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TG_ITG_CTG_OTG/NBCTG51.md` — `28.979` palavras — não revisado: cabecalho, alinea-quebrada, sumario-sem-heading
- [ ] `normas/NBC_TG_ITG_CTG_OTG/NBCTG900.md` — `9.737` palavras — não revisado: cabecalho, alinea-quebrada
- [ ] `normas/NBC_TG_ITG_CTG_OTG/NBCTGEC.md` — `30.666` palavras — não revisado: cabecalho, sumario-sem-heading
- [ ] `normas/NBC_TG_ITG_CTG_OTG/OTG2003(R1).md` — `3.588` palavras — não revisado: cabecalho, alinea-quebrada

## Normas NBC TI

- [ ] `normas/NBC_TI/RES_986.md` — `1.984` palavras — não revisado: cabecalho
