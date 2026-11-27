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

## Mudando a interface

Os princípios, tokens e componentes estão no [`DESIGN.md`](DESIGN.md). Duas regras práticas:

- Componente novo com texto ou controle: acrescente o par de cores em `scripts/verificar-contraste.mjs`.
- Cor nova é um token novo em `assets/site.css`, nos dois temas; nunca um valor solto numa regra.

## Mudando uma norma

Siga a skill [`skills/revisao-editorial-normas/SKILL.md`](skills/revisao-editorial-normas/SKILL.md). O texto normativo não se reescreve: ajustes se limitam a estrutura, legibilidade e fidelidade à fonte, e toda palavra que mudar passa por `npm run guardar`.

Concluir uma norma exige conferi-la contra o PDF com as ferramentas do mantenedor, que gravam a proveniência em `controle/revisoes.json`. Sem elas, deixe a norma fora de `revisados` e avise que está pronta para a conferência.
