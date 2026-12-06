// aceitar.mjs: filtro e registro das divergências aceitas.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { aceitasDasDivergencias, filtrarDivergencias } from './aceitar.mjs';

const divs = [
  { pagina: 2, antes: ['compomentes'], depois: ['componentes'] },
  { pagina: 2, antes: [], depois: ['nota', '2'] },
  { pagina: 5, antes: ['revisão'], depois: [] },
];

test('filtra por página e por palavra (de qualquer lado)', () => {
  assert.equal(filtrarDivergencias(divs, { pagina: 2 }).length, 2);
  assert.deepEqual(filtrarDivergencias(divs, { contendo: 'Revisão' }), [divs[2]]);
  assert.deepEqual(filtrarDivergencias(divs, { pagina: 2, contendo: 'nota' }), [divs[1]]);
  assert.equal(filtrarDivergencias(divs, {}).length, 3);
  assert.deepEqual(filtrarDivergencias(divs, { pagina: 9 }), []);
});

test('a aceita leva o texto exato dos dois lados e o motivo com a página', () => {
  assert.deepEqual(aceitasDasDivergencias([divs[0], divs[2]], 'erro do PDF'), [
    { pdf: 'compomentes', markdown: 'componentes', motivo: 'erro do PDF (p.2)' },
    { pdf: 'revisão', markdown: '', motivo: 'erro do PDF (p.5)' },
  ]);
});

test('sem motivo, recusa', () => {
  assert.throws(() => aceitasDasDivergencias(divs, ' '), /motivo/);
});

// ---------- linha de comando, num repositório de mentira: aceitar já deixa a conferência em dia ----------

test('aceitar --gravar registra as aceitas e a conferência recalculada; o lint não vê conferência velha', async (t) => {
  const { execFileSync } = await import('node:child_process');
  const { readFileSync, writeFileSync } = await import('node:fs');
  const { join } = await import('node:path');
  try {
    execFileSync('pdftotext', ['-v'], { stdio: 'ignore' });
  } catch {
    t.skip('sem poppler');
    return;
  }
  const { repoFalso, pdfMinimo } = await import('./repo-falso.mjs');
  const { site, pdfs } = repoFalso('aceitar-');
  const NORMA = 'normas/CPCs/CPC_99.md';
  writeFileSync(join(site, NORMA), '# Norma\n\nTexto da norma acrescentado.\n');
  const texto = 'Norma Texto da norma.';
  writeFileSync(join(pdfs, 'CPCs/CPC 99.pdf'), pdfMinimo(texto));
  writeFileSync(join(site, 'controle/revisoes.json'), JSON.stringify({ revisados: [NORMA] }));
  const env = { ...process.env, SITE_DIR: site, PDF_DIR: pdfs };
  // a saída interessa mesmo com código 1 (o verificador sai com 1 quando há divergência sem explicação)
  const rodar = (script, ...args) => {
    try {
      return execFileSync(process.execPath, [script, ...args], { encoding: 'utf8', env, stdio: ['ignore', 'pipe', 'pipe'] });
    } catch (e) {
      return `${e.stdout}${e.stderr}`;
    }
  };
  rodar('verificar-fidelidade.mjs', join(site, NORMA), '--registrar', '--pdfs', pdfs);
  const estado = () => JSON.parse(readFileSync(join(site, 'controle/revisoes.json'), 'utf8'));
  assert.ok(estado().proveniencia[NORMA].sem_explicacao > 0, 'começa com divergência sem explicação');

  const saida = rodar('aceitar.mjs', join(site, NORMA), '--motivo', 'teste', '--gravar');
  assert.match(saida, /0 sem explicação/);
  assert.equal(estado().proveniencia[NORMA].sem_explicacao, 0);
  const { lintar } = await import(join(site, 'scripts/lib/normas.mjs'));
  const problemas = lintar(NORMA, readFileSync(join(site, NORMA), 'utf8'), estado()).map((p) => p.regra);
  assert.ok(!problemas.includes('conferencia-velha') && !problemas.includes('fidelidade'), problemas.join(', '));
});
