# AGENTS.md

Instruções canônicas para agentes que trabalham neste repositório.

Para **consultar** as normas, leia `docs/consulta-por-agentes.md`. Tudo abaixo é para quem edita.

## Escopo e operação

Quando o usuário indicar `wikistandards`, use diretamente a raiz deste repositório. Não procure clones, espelhos ou cópias fora dele, salvo pedido explícito. Preserve alterações locais e mantenha as mudanças focadas no pedido atual.

## Projeto

- `normas/`: fonte normativa em Markdown.
- `catalogo/` e `families/`: navegação e material auxiliar.
- `skills/`: fluxos especializados para tarefas editoriais e de documentação.
- `tools/`: ferramentas do mantenedor (conferência contra PDF, aplicação de Revisões do CPC), com instalação própria; leia `tools/README.md` e `tools/HANDOFF.md` antes de usá-las.

Preserve o conteúdo normativo. O material auxiliar pode organizar a consulta, mas não reescreve nem substitui a fonte.

## Regras editoriais

- Não altere, resuma ou reescreva o sentido jurídico ou técnico do texto normativo.
- Limite ajustes editoriais ao necessário para estrutura, legibilidade e fidelidade.
- Em conflito entre material auxiliar e norma, priorize a fonte normativa indicada pelo fluxo da tarefa.

## Revisões editoriais

Quando a tarefa for revisão editorial de normas:

- Trabalhe somente com o arquivo Markdown-alvo e os arquivos de apoio cujos caminhos o usuário informar.
- Se faltarem os caminhos, peça-os antes de procurar arquivos.
- Consulte `PROMPT-EDITORIAL-SESSAO.md` para o template da sessão.
- Use `skills/revisao-editorial-normas/SKILL.md`.
- Para ver o próximo arquivo pendente e o que falta nele: `node scripts/lint-normas.mjs --pending`.
- Não edite `LISTA-MESTRA-ESCOPO-EDITORIAL.md` nem `normas/INDEX.json` à mão; são gerados por `node scripts/gerar-lista-mestra.mjs` e `node scripts/gerar-indice.mjs`.

## Validação

Como validar e quando cada comando roda: [`CONTRIBUTING.md`](CONTRIBUTING.md). O trabalho está concluído quando `npm run check` passa.

## Prioridade

Instruções diretas do usuário têm prioridade; depois, siga este arquivo e as instruções específicas da tarefa.

## Agent skills

### Issue tracker

Issues e specs ficam em markdown local, em `.scratch/<funcionalidade>/`. Ver `docs/agents/issue-tracker.md`.

### Triage labels

Os cinco papéis padrão, com o mesmo nome (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`). Ver `docs/agents/triage-labels.md`.

### Domain docs

Contexto único: `GLOSSARY.md` e `docs/adr/` na raiz. Ver `docs/agents/domain.md`.
