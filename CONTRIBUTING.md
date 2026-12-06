# Contribuindo

Como validar uma mudança antes de enviá-la. Vale para quem edita à mão e para quem usa um agente.

## Preparação

```sh
npm ci
git config core.hooksPath .githooks      # roda o `check` a cada commit
```

## Validações

| Comando | O que valida | Quando roda |
| --- | --- | --- |
| `npm run check` | Tudo que é rápido e não precisa de navegador: as linhas abaixo | a cada commit (hook) e no CI |
| `npm run lint:html` | Validade do `index.html` | dentro do `check` |
| `npm run lint:js` | ESLint em `assets/` e `scripts/` | dentro do `check` |
| `npm run lint:site` | Texto em `rem` (mínimo `0.8125rem`), mesmo valor de cache em `site.js` e `index.html`, links de `_sidebar.md` e `home.md` apontando para páginas que existem | dentro do `check` |
| `npm run contraste` | Contraste WCAG dos pares texto/fundo nos temas claro e escuro, e cor literal fora dos tokens | dentro do `check` |
| `npm test` | Testes de `scripts/` (regra de palavras, normalizador, guarda, lint das normas) | dentro do `check` |
| `npm run lint:normas` | Lint editorial das normas (`normas/`), com erros e avisos | o `check` roda só os erros (`--erros`) |
| `npm run lista` | Gera a lista-mestra; com `-- --check` só confere se está em dia | o `check` usa a conferência |
| `npm run indice` | Gera `normas/INDEX.json` (estado de cada norma, Revisões incorporadas); com `-- --check` só confere | o `check` usa a conferência; rode depois de `concluir` ou de `incorporar-revisao` |

## Mudando a interface

Os princípios, tokens e componentes estão no [`DESIGN.md`](DESIGN.md). Duas regras práticas:

- Componente novo com texto ou controle: acrescente o par de cores em `scripts/verificar-contraste.mjs`.
- Cor nova é um token novo em `assets/site.css`, nos dois temas; nunca um valor solto numa regra.

## Mudando uma norma

Siga a skill [`skills/revisao-editorial-normas/SKILL.md`](skills/revisao-editorial-normas/SKILL.md). O texto normativo não se reescreve: ajustes se limitam a estrutura, legibilidade e fidelidade à fonte, e toda palavra que mudar passa por `npm run guardar`.

Concluir uma norma exige conferi-la contra o PDF com as ferramentas do mantenedor, que gravam a proveniência em `controle/revisoes.json`. Sem elas, deixe a norma fora de `revisados` e avise que está pronta para a conferência.

`controle/revisoes.json` só se lê e grava pelo módulo `scripts/lib/estado.mjs` (operações como marcar revisada, aceitar divergências, registrar conferência), que valida o dado e mantém o arquivo num formato único: não edite o JSON à mão nem por script próprio. A conferência guarda também a impressão digital do Markdown conferido (`texto_conferido`): se o texto de uma norma concluída mudar depois, o lint acusa `conferencia-velha` (erro) até ela ser conferida de novo.

## Revisões do CPC

As normas mudam por documentos de Revisão que o CPC publica em [Documentos Emitidos › Revisões](https://www.cpc.org.br/CPC/Documentos-Emitidos/Revisoes). Para baixá-los (documento, termo de aprovação e relatório de audiência de cada Revisão), numa pasta fora do repositório:

```sh
node scripts/baixar-revisoes-cpc.mjs <pasta> --listar        # só lista as Revisões do site
node scripts/baixar-revisoes-cpc.mjs <pasta>                 # baixa todas; numa nova rodada, só as que faltam
node scripts/baixar-revisoes-cpc.mjs <pasta> --apenas 28,29  # só essas Revisões de Pronunciamentos
```

A pasta recebe uma subpasta por Revisão e um `indice.json` com datas e links de origem.

As Revisões aprovadas que o texto das normas ainda não incorporou ficam em [`controle/revisoes-do-cpc.json`](controle/revisoes-do-cpc.json), norma a norma (`pendente` ou `incorporada`). O lint avisa em cada norma com Revisão pendente (`revisao-pendente`), e `npm run resumo` mostra quantas são.

### Como incorporar uma Revisão

O documento da Revisão marca o que sai (tachado) e o que entra (sublinhado). Na norma:

- **Item alterado:** o texto antigo fica em `<del>` (nota antiga, como "(Alterado pela Revisão CPC 03)", fora do `<del>`) e o novo vem abaixo com "(Alterado pela Revisão de Pronunciamentos Técnicos nº N)". Item novo: "(Incluído pela …)". Tabela inteira substituída: "(Tabela alterada pela …)". Linha de lista de referências: a antiga em `<del>`, a nova abaixo.
- **Vale a redação inteira da Revisão**, mesmo onde o texto de base dela difere do PDF compilado. Liste essas diferenças no commit.
- **Erro de digitação do documento é reproduzido** e anotado em `observacao` no controle. Exceção: ponto final tachado junto com o texto antigo é mantido.
- **Data em branco** ("aprovada pelo CPC em XXXXX de 2025"): preencha com a data do termo de aprovação.
- **Nota de rodapé:** `<sup>*</sup>` no ponto citado e o texto da nota logo depois do item, nunca no meio de uma lista.
- **Seção de vigência que a norma não tem:** crie o título com o nome que a Revisão usa.
- **Depois de aplicar o texto: mudou o texto, reconfira.** Numa norma já conferida, qualquer mudança de texto deixa a conferência velha, e o lint acusa `conferencia-velha` (erro em norma concluída). O texto da Revisão não está no PDF compilado, então o verificador acusa divergência: confira cada uma e aceite com o motivo "texto da Revisão … incorporada" (`aceitar --gravar`, nas ferramentas do mantenedor, já registra a conferência de novo). Todo `<del>` novo entra em `tachados`: `node scripts/estado.mjs registrar-tachados <norma>`.
- **Por último, marque a Revisão:** `node scripts/estado.mjs incorporar-revisao <número> <norma>` e, em seguida, `npm run indice` (o `aplicar.py` já faz isso ao chamar `incorporar`). O comando recusa enquanto a conferência da norma estiver velha. `node scripts/estado.mjs conferencia-velha` lista as que faltam reconferir.
