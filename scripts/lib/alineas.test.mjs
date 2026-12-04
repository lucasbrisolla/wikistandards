// Alíneas: defeitos com achar + consertar no mesmo módulo.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { alineaEmendada, alineaNumerada, ehAlineaEmendada, romanaSemRecuo } from './alineas.mjs';

const L = (s) => s.split('\n');

// propriedade comum: consertado, o defeito some; consertar de novo não muda nada
function propriedade(defeito, casos) {
  for (const ls of casos) {
    const uma = defeito.consertar(ls);
    assert.deepEqual(defeito.achar(uma), [], ls.join(' / '));
    assert.deepEqual(defeito.consertar(uma), uma, ls.join(' / '));
  }
}

// ---------- alínea numerada pelo conversor ("3. (a)") ----------

test('alínea numerada: achar acusa "N. (x)", inclusive "(b1)"; não acusa item comum nem alínea em lista', () => {
  assert.deepEqual(alineaNumerada.achar(L('2. (a) um;\n3. (b1) dois;\n4. Item comum.\n- (c) três;\n5. (ii) sub')), [0, 1, 4]);
});

test('alínea numerada: consertar vira alínea; romana recua pelo contexto; (i) depois de (h) é letra', () => {
  assert.deepEqual(alineaNumerada.consertar(L('2. (a) um;\n3. (i) sub;\n4. (b) dois.')), L('- (a) um;\n  - (i) sub;\n- (b) dois.'));
  assert.deepEqual(alineaNumerada.consertar(L('- (h) oito;\n9. (i) nove.')), L('- (h) oito;\n- (i) nove.'));
  assert.deepEqual(alineaNumerada.consertar(L('3. (b) balanço;\n3. (b1) resultado;')), L('- (b) balanço;\n- (b1) resultado;'));
  // item novo recomeça a contagem: "(i)" logo depois dele é romana
  assert.deepEqual(alineaNumerada.consertar(L('- (h) última;\n4. Novo item:\n5. (i) primeira')), L('- (h) última;\n4. Novo item:\n  - (i) primeira'));
});

test('alínea numerada: só as linhas acusadas mudam (alínea que já está em lista fica como está)', () => {
  assert.deepEqual(alineaNumerada.consertar(L('- (a) um;\n- (i) sub;\n3. (ii) sub2;')), L('- (a) um;\n- (i) sub;\n  - (ii) sub2;'));
});

test('alínea numerada: propriedade', () => {
  propriedade(alineaNumerada, [L('2. (a) um;\n3. (i) sub;\n4. (b) dois.'), L('- (h) oito;\n9. (i) nove.'), L('3. (b1) x'), L('- (a) já certo;')]);
});

// ---------- romana sem recuo (ainda fora do lint) ----------

test('romana sem recuo: "- (i)" logo abaixo de alínea de letra vira subalínea; (i) depois de (h) fica', () => {
  assert.deepEqual(romanaSemRecuo.achar(L('- (a) um;\n- (i) sub;\n- (ii) sub2;\n- (b) dois.')), [1, 2]);
  assert.deepEqual(romanaSemRecuo.consertar(L('- (a) um;\n- (i) sub;\n- (b) dois.')), L('- (a) um;\n  - (i) sub;\n- (b) dois.'));
  assert.deepEqual(romanaSemRecuo.achar(L('- (h) oito;\n- (i) nove.')), []);
  propriedade(romanaSemRecuo, [L('- (a) um;\n- (i) sub;\n- (ii) sub2;\n- (b) dois.'), L('- (h) oito;\n- (i) nove.')]);
});

// ---------- alínea emendada na anterior ----------

test('alínea emendada: achar acusa "- (a) …; e (b) …"; consertar separa em duas linhas, também em cadeia', () => {
  assert.deepEqual(alineaEmendada.achar(L('- (a) primeiro; e (b) segundo.\n- (c) terceiro; ou (d) quarto.\n- (e) cita os itens (a); e (b) acima')), [0, 1]);
  assert.deepEqual(alineaEmendada.consertar(L('- (a) primeiro; e (b) segundo; ou (c) terceiro.')), L('- (a) primeiro; e\n- (b) segundo; ou\n- (c) terceiro.'));
  assert.deepEqual(alineaEmendada.consertar(L('  - (i) um; e (ii) dois.')), L('  - (i) um; e (ii) dois.'), 'romana não é acusada (só letra seguinte)');
});

test('alínea emendada: propriedade', () => {
  propriedade(alineaEmendada, [L('- (a) primeiro; e (b) segundo.'), L('- (a) a; e (b) b; ou (c) c.'), L('- (a) sem emenda;')]);
});

test('alínea seguinte emendada na anterior é apontada; enumeração no meio da frase, não', () => {
  assert.equal(ehAlineaEmendada('- (a) ativos e passivos; e (b) receitas e despesas para o período.'), true);
  assert.equal(ehAlineaEmendada('- (b) uma coisa; ou (c) outra.'), true);
  assert.equal(ehAlineaEmendada('18. É permitido desde que: (i) as condições; e (ii) a documentação.'), false);
  assert.equal(ehAlineaEmendada('18. A entidade deve: (a) reconhecer o ativo; e (b) mensurá-lo.'), false, 'enumeração em prosa, com letra seguinte');
  assert.equal(ehAlineaEmendada('- (a) ativos; e (c) receitas.'), false, 'só a letra seguinte');
  assert.equal(ehAlineaEmendada('- (a) ativos e passivos; e'), false);
});

test('alínea numerada: título recomeça a contagem; desdobramento "(i1)" nunca é romana', () => {
  assert.deepEqual(alineaNumerada.consertar(L('- (h) oito;\n### Título\n5. (i) sub')), L('- (h) oito;\n### Título\n  - (i) sub'));
  assert.deepEqual(alineaNumerada.consertar(L('- (a) um;\n3. (i1) desdobramento')), L('- (a) um;\n- (i1) desdobramento'));
});

test('romana já recuada logo depois de (h) não confunde o (i) de letra que vem depois', () => {
  const md = L('- (h) oito:\n  - (i) sub um;\n  - (ii) sub dois.\n- (i) nove.');
  assert.deepEqual(romanaSemRecuo.achar(md), []);
});
