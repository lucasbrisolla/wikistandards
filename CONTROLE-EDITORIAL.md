# Controle Editorial

Documento de referência do processo editorial das normas publicadas no `Wiki Standards`.

O controle operacional, arquivo por arquivo, fica na [Lista-Mestra do Escopo Editorial](LISTA-MESTRA-ESCOPO-EDITORIAL.md). Este arquivo registra o padrão adotado, o resumo por família e as próximas frentes; não duplica checkboxes nem status individuais.

## Legenda

- `Não iniciado`: nenhum arquivo da família está marcado na lista-mestra.
- `Em andamento`: parte dos arquivos da família está marcada.
- `Concluído`: todos os arquivos da família estão marcados.
- `Piloto`: arquivo escolhido como referência de padrão; não substitui o marcador da lista-mestra.

## Padrão editorial de referência

Usar como referência o trabalho aplicado em `CPC 51`:
- topo editorial legível
- headings alinhados ao sumário original
- alíneas e subalíneas reconstruídas em Markdown limpo
- sumários/apêndices reestruturados quando a conversão estiver corrompida
- legibilidade priorizada sobre fidelidade visual bruta ao PDF

## Resumo por família

| Família | Qtde. | Prioridade | Situação geral | Observação |
|---|---:|---|---|---|
| CPCs | 53 | Alta | Em andamento | `CPC 51` concluído como piloto e referência |
| ICPCs | 23 | Média | Em andamento | Concluir os arquivos ainda pendentes |
| NBC TA/CTA | 68 | Média | Não iniciado | Normas longas e úteis para testar TOC |
| NBC TG/ITG/CTG/OTG | 70 | Alta | Não iniciado | Acervo grande, provável maior esforço editorial |
| NBC TI | 1 | Baixa | Não iniciado | Caso isolado |

## Próximas ondas sugeridas

1. Fechar um lote curto de `CPCs` de alta relevância ainda pendentes, começando por `CPC 00` e `CPC 26`
2. Concluir os arquivos pendentes de `ICPCs`
3. Escolher `1` norma de `NBC TA/CTA` e `1` de `NBC TG/ITG/CTG/OTG` para medir adaptação do padrão

## Regras de atualização

- Ao formatar um arquivo, atualizar o checkbox correspondente na lista-mestra.
- Ao usar uma norma como referência de padrão, registrá-la como `Piloto` neste arquivo.
- Manter o resumo por família coerente com a lista-mestra.
- Sempre registrar observações curtas sobre o tipo de problema encontrado:
  exemplos: `sumário corrompido`, `listas quebradas`, `tabela ruim`, `headings achatados`
