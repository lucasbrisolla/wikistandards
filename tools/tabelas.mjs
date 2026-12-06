#!/usr/bin/env node
// Por que a conta de uma tabela não fecha? Para cada tabela com divergência sem explicação por perto,
// mostra as palavras que sobram de cada lado (com a mesma folga da regra de tabela). Somente leitura.
//
// Uso:  node tabelas.mjs <norma.md> [--pagina N]

import { existsSync, readFileSync } from 'node:fs';
import { colarSobrescritos, faixasDeTabelas, FOLGA_DA_TABELA, MAXIMO_NA_FOLGA, verificarFidelidade } from './fidelidade.mjs';
import { fonteDaNorma } from './fonte.mjs';
import { extrairPaginas } from './poppler.mjs';
import { aceitasDe } from './proveniencia.mjs';
import { ESTADO } from './repo.mjs';

const contagem = (listas) => listas.flat().reduce((m, w) => m.set(w, (m.get(w) ?? 0) + 1), new Map());
const sobra = (a, b) => [...a].filter(([w, n]) => (b.get(w) ?? 0) < n).map(([w, n]) => `${w}×${n - (b.get(w) ?? 0)}`);

/** Para cada faixa de tabela, as divergências sem explicação que entram na conta e o que sobra de cada lado. */
export function diagnosticar(semExplicacao, faixas) {
  const out = [];
  for (const f of faixas) {
    const dentro = semExplicacao.filter(
      (d) => d.antes.length + d.depois.length <= MAXIMO_NA_FOLGA && d.posicaoDepois >= f.inicio - FOLGA_DA_TABELA && d.posicaoDepois <= f.fim + FOLGA_DA_TABELA,
    );
    if (!dentro.length) continue;
    const pdf = contagem(dentro.map((d) => d.antes));
    const md = contagem(dentro.map((d) => d.depois));
    out.push({ faixa: f, paginas: [...new Set(dentro.map((d) => d.pagina))], soPdf: sobra(pdf, md), soMd: sobra(md, pdf), grandes: semExplicacao.filter((d) => d.antes.length + d.depois.length > MAXIMO_NA_FOLGA && d.posicaoDepois >= f.inicio - FOLGA_DA_TABELA && d.posicaoDepois <= f.fim + FOLGA_DA_TABELA).length });
  }
  return out;
}

function main(argv) {
  const alvo = argv.find((a, i) => !a.startsWith('--') && !['--pagina', '--pdf', '--pdfs'].includes(argv[i - 1]));
  const { pdf, norma: caminho } = alvo ? fonteDaNorma(alvo, { argv }) : {};
  if (!alvo || !existsSync(alvo) || !pdf) {
    console.error('Uso: node tabelas.mjs <norma.md> [--pagina N]  (precisa do PDF)');
    return 2;
  }
  const md = readFileSync(alvo, 'utf8');
  const r = verificarFidelidade(extrairPaginas(pdf), md, { aceitas: aceitasDe(ESTADO.ler(), caminho) });
  const pagina = argv.includes('--pagina') ? Number(argv[argv.indexOf('--pagina') + 1]) : null;
  const itens = diagnosticar(r.semExplicacao, faixasDeTabelas(colarSobrescritos(md))).filter((i) => pagina === null || i.paginas.includes(pagina));
  if (!itens.length) {
    console.log('Nenhuma tabela com divergência sem explicação por perto.');
    return 0;
  }
  for (const i of itens) {
    console.log(`tabela (palavras ${i.faixa.inicio}–${i.faixa.fim}), p.${i.paginas.join(', ')}`);
    console.log(`  só no PDF: ${i.soPdf.join(' ') || '—'}`);
    console.log(`  só no MD : ${i.soMd.join(' ') || '—'}`);
    if (i.grandes) console.log(`  + ${i.grandes} divergência(s) grande(s) colada(s) à tabela, fora da conta (mais de ${MAXIMO_NA_FOLGA} palavras)`);
  }
  return 1;
}

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = main(process.argv.slice(2));
