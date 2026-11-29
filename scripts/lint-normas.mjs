#!/usr/bin/env node
// Uso:
//   node scripts/lint-normas.mjs                 lint de todas as normas (exit 1 se alguma revisada falhar)
//   node scripts/lint-normas.mjs <caminho.md>... lint dos arquivos indicados (exit 1 se houver erro)
//   node scripts/lint-normas.mjs --pending       próximo arquivo pendente e o que falta nele
//   node scripts/lint-normas.mjs --summary       resumo por família
//   opção --erros: mostra só os erros (os avisos ficam de fora); é como o `npm run check` roda
import { analisarTudo, FAMILIAS } from './lib/normas.mjs';

const args = process.argv.slice(2);
const soErros = args.includes('--erros');
const todos = analisarTudo();
const fmt = (p) => `  ${p.nivel === 'erro' ? '✗' : '!'} ${p.regra}${p.linha ? `:${p.linha}` : ''} — ${p.msg}`;

if (args.includes('--summary')) {
  for (const f of FAMILIAS) {
    const doGrupo = todos.filter((t) => t.familia === f);
    const ok = doGrupo.filter((t) => t.concluido).length;
    console.log(`${f.nome.padEnd(22)} ${String(ok).padStart(3)}/${String(doGrupo.length).padEnd(3)} concluídos`);
  }
  const comRevisao = todos.filter((t) => t.problemas.some((p) => p.regra === 'revisao-pendente'));
  if (comRevisao.length)
    console.log(`\n${comRevisao.length} norma(s) com Revisão do CPC pendente (${comRevisao.filter((t) => t.concluido).length} delas concluídas); veja controle/revisoes-do-cpc.json`);
  process.exit(0);
}

if (args.includes('--pending')) {
  const prox = todos.find((t) => !t.concluido);
  if (!prox) {
    console.log('Nenhum arquivo pendente.');
    process.exit(0);
  }
  console.log(`Próximo pendente: ${prox.path} (${prox.palavras.toLocaleString('pt-BR')} palavras)`);
  console.log(
    !prox.revisado
      ? 'Ainda não revisado contra o PDF. Pendências mecânicas:'
      : prox.erros.length
        ? 'Marcado como revisado, mas regrediu no lint:'
        : 'Revisado, mas com divergência sem explicação contra o PDF (verificar-fidelidade, em wikistandards-tools):',
  );
  console.log(prox.problemas.length ? prox.problemas.map(fmt).join('\n') : '  (nenhuma — falta só a revisão contra o PDF)');
  process.exit(0);
}

const alvos = args.filter((a) => !a.startsWith('--'));
const lista = alvos.length ? todos.filter((t) => alvos.some((a) => a.endsWith(t.path) || t.path.endsWith(a))) : todos;
if (alvos.length && lista.length === 0) {
  console.error(`Nenhuma norma encontrada para: ${alvos.join(', ')}`);
  process.exit(2);
}

let falhou = 0;
for (const t of lista) {
  const mostrar = soErros ? t.erros : t.problemas;
  const relevante = alvos.length || t.revisado ? mostrar : [];
  if (!relevante.length) continue;
  console.log(`${t.path}${t.revisado ? '' : ' (não revisado)'}`);
  console.log(relevante.map(fmt).join('\n'));
  if (t.erros.length && (alvos.length || t.revisado)) falhou++;
}
const regress = todos.filter((t) => t.revisado && t.erros.length).length;
const divergentes = todos.filter((t) => t.revisado && !t.erros.length && !t.fiel).length;
const velhas = todos.filter((t) => t.revisado && t.erros.some((e) => e.regra === 'conferencia-velha')).length;
console.log(
  alvos.length
    ? `\n${lista.length} arquivo(s) verificado(s); ${falhou} com erro.`
    : `\n${todos.filter((t) => t.concluido).length}/${todos.length} concluídos; ${regress} revisado(s) com regressão; ${divergentes} revisado(s) divergente(s) do PDF; ${velhas} com conferência velha.`,
);
process.exit(falhou ? 1 : 0);
