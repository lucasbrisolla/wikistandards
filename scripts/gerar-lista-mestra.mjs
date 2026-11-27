#!/usr/bin/env node
// Gera LISTA-MESTRA-ESCOPO-EDITORIAL.md a partir dos arquivos + lint + controle/revisoes.json.
//   node scripts/gerar-lista-mestra.mjs           reescreve a lista
//   node scripts/gerar-lista-mestra.mjs --check   falha (exit 1) se a lista estiver desatualizada
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { analisarTudo, FAMILIAS, ROOT, formatarMilhar } from './lib/normas.mjs';

const todos = analisarTudo();
const DEST = join(ROOT, 'LISTA-MESTRA-ESCOPO-EDITORIAL.md');

const situacao = (ok, total) => (ok === 0 ? 'Não iniciado' : ok === total ? 'Concluído' : 'Em andamento');

let md = `# Lista-Mestra do Escopo Editorial

> Arquivo **gerado** por \`node scripts/gerar-lista-mestra.mjs\`. Não edite à mão.

Controle operacional da formatação editorial dos arquivos Markdown do repositório \`wikistandards\`.

Um item é \`[x]\` quando as três condições valem:

1. o arquivo consta em \`revisados\` em [\`controle/revisoes.json\`](controle/revisoes.json), ou seja, foi conferido contra o PDF;
2. o arquivo passa em todas as regras de erro de \`scripts/lint-normas.mjs\` (inclusive ter a proveniência do PDF registrada);
3. a última conferência contra o PDF não deixou divergência sem explicação (\`sem_explicacao: 0\` em \`proveniencia\`), ou a norma não tem PDF (\`"sem fonte"\`).

Itens \`[ ]\` mostram o que falta: \`não revisado\`, \`regrediu\` (revisado, mas falha no lint), \`divergente do PDF\` (revisado, mas com divergência sem explicação) e as regras que falham.
O [\`CONTROLE-EDITORIAL.md\`](CONTROLE-EDITORIAL.md) registra o padrão e o planejamento.

As contagens de palavras são estimativas (palavras separadas por espaço) e servem para dimensionar esforço.

## Resumo por família

| Família | Qtde. | Concluídos | Situação |
|---|---:|---:|---|
`;
for (const f of FAMILIAS) {
  const g = todos.filter((t) => t.familia === f);
  const ok = g.filter((t) => t.concluido).length;
  md += `| ${f.nome} | ${g.length} | ${ok} | ${situacao(ok, g.length)} |\n`;
}
const totalOk = todos.filter((t) => t.concluido).length;
md += `| **Total** | **${todos.length}** | **${totalOk}** | |\n`;

for (const f of FAMILIAS) {
  md += `\n## ${f.titulo}\n\n`;
  for (const t of todos.filter((x) => x.familia === f)) {
    let linha = `- [${t.concluido ? 'x' : ' '}] \`${t.path}\` — \`${formatarMilhar(t.palavras)}\` palavras`;
    if (!t.concluido) {
      const regras = [...new Set(t.erros.map((e) => e.regra))];
      if (t.revisado && !regras.length) {
        const aviso = t.problemas.find((p) => p.regra === 'fidelidade');
        linha += ` — divergente do PDF${aviso ? `: ${aviso.msg}` : ''}`;
      } else {
        const estado = t.revisado ? 'regrediu' : 'não revisado';
        linha += ` — ${estado}${regras.length ? `: ${regras.join(', ')}` : ''}`;
      }
    }
    md += linha + '\n';
  }
}

if (process.argv.includes('--check')) {
  let atual = '';
  try {
    atual = readFileSync(DEST, 'utf8');
  } catch {
    // lista ainda não existe: tratada como desatualizada
  }
  if (atual !== md) {
    console.error('LISTA-MESTRA-ESCOPO-EDITORIAL.md está desatualizada. Rode: node scripts/gerar-lista-mestra.mjs');
    process.exit(1);
  }
  console.log('Lista-mestra em dia.');
} else {
  writeFileSync(DEST, md);
  console.log(`Lista-mestra gerada: ${totalOk}/${todos.length} concluídos.`);
}
