# Controle Editorial

Documento de referência do processo editorial das normas publicadas no `Wiki Standards`.

O controle operacional, arquivo por arquivo, fica na [Lista-Mestra do Escopo Editorial](LISTA-MESTRA-ESCOPO-EDITORIAL.md). Este arquivo registra o padrão adotado, o resumo por família e as próximas frentes; não duplica checkboxes nem status individuais.

## Legenda

- `Piloto`: arquivo escolhido como referência de padrão; não substitui o status gerado na lista-mestra.

Quantidades, concluídos e situação por família (`Não iniciado`, `Em andamento`, `Concluído`) ficam no resumo gerado no topo da [Lista-Mestra](LISTA-MESTRA-ESCOPO-EDITORIAL.md#resumo-por-família). Não são repetidos aqui.

## Padrão editorial de referência

Usar como referência o trabalho aplicado em `CPC 51`:
- topo editorial legível
- headings alinhados ao sumário original
- alíneas e subalíneas reconstruídas em Markdown limpo
- sumários/apêndices reestruturados quando a conversão estiver corrompida
- legibilidade priorizada sobre fidelidade visual bruta ao PDF

## Prioridade e observações por família

| Família | Prioridade | Observação |
|---|---|---|
| CPCs | Alta | `CPC 51` concluído como piloto e referência |
| ICPCs | Média | Concluir os arquivos ainda pendentes |
| NBC TA/CTA | Média | Normas longas e úteis para testar TOC |
| NBC TG/ITG/CTG/OTG | Alta | Acervo grande, provável maior esforço editorial |
| NBC TI | Baixa | Caso isolado |

## Próximas ondas sugeridas

1. Fechar um lote curto de `CPCs` de alta relevância ainda pendentes, começando por `CPC 00` e `CPC 26`
2. Concluir os arquivos pendentes de `ICPCs`
3. Escolher `1` norma de `NBC TA/CTA` e `1` de `NBC TG/ITG/CTG/OTG` para medir adaptação do padrão

## Regras de atualização

- A lista-mestra é gerada (`node scripts/gerar-lista-mestra.mjs`); não editar checkboxes à mão.
- Um arquivo conta como concluído quando está em `revisados` em `controle/revisoes.json` (conferido contra o PDF) e passa em `node scripts/lint-normas.mjs`.
- Divergências entre Sumário e heading que vêm da própria fonte vão em `excecoes_sumario` no mesmo arquivo.
- Ao usar uma norma como referência de padrão, registrá-la como `Piloto` neste arquivo.
- Registrar observações curtas sobre o tipo de problema encontrado; exemplos: `sumário corrompido`, `listas quebradas`, `tabela ruim`, `headings achatados`.
