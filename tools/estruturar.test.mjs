// estruturar.mjs: cada passo de estrutura, isolado.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { alineas, cortados, emendadas, emendar, itens, notas, sumario, tachados, termos } from './estruturar.mjs';

const L = (s) => s.split('\n');

test('termos: tira Termos de uso e Notice até o sumário', () => {
  assert.deepEqual(termos(L('# T\n## * Termos de uso\ntexto\n## * Notice\nnotice\n| Sumário | Item |')), L('# T\n| Sumário | Item |'));
  assert.deepEqual(termos(L('sem bloco')), L('sem bloco'));
});

test('sumario: junta o pedaço que o conversor separou', () => {
  const s = L('| Sumário | Item |\n|---|---|\n| A | 1 |\n\n| B | 2 |\n|---|---|\n| C | 3 |\n\ntexto');
  assert.deepEqual(sumario(s), L('| Sumário | Item |\n|---|---|\n| A | 1 |\n| B | 2 |\n| C | 3 |\n\ntexto'));
});

test('alineas: número do conversor sai; romanas aninham; (i) depois de (h) é letra', () => {
  assert.deepEqual(alineas(L('2. (a) um;\n3. (i) sub;\n- (ii) sub2;\n4. (b) dois.')), L('- (a) um;\n  - (i) sub;\n  - (ii) sub2;\n- (b) dois.'));
  assert.deepEqual(alineas(L('- (h) oito;\n- (i) nove.')), L('- (h) oito;\n- (i) nove.'));
  // item novo recomeça a contagem: depois de (h) e de um item, "(a)…(i)" volta a ser alínea e subalínea
  assert.deepEqual(alineas(L('- (h) oito;\n12. Item novo.\n- (a) um;\n- (i) sub.')), L('- (h) oito;\n12. Item novo.\n- (a) um;\n  - (i) sub.'));
});

test('alineas: item numerado novo recomeça a contagem: "(i)" logo depois dele é romana, não a letra depois de (h)', () => {
  assert.deepEqual(alineas(L('- (h) última alínea;\n4. Novo item:\n- (i) primeira')), L('- (h) última alínea;\n4. Novo item:\n  - (i) primeira'));
  assert.deepEqual(alineas(L('- (h) última alínea;\n- (i) seguinte')), L('- (h) última alínea;\n- (i) seguinte'));
});

test('itens: "- B1." vira parágrafo, número inventado sai, item colado ganha linha em branco', () => {
  assert.deepEqual(itens(L('texto\n- B1. um\n6. 2A. dois')), L('texto\n\nB1. um\n\n2A. dois'));
  assert.deepEqual(itens(L('## T\nB1. um')), L('## T\nB1. um'));
});

test('cortados: emenda, leva a nota para depois e junta hífen sem espaço', () => {
  assert.deepEqual(cortados(L('Texto que para no\n\n<sup>1</sup> Nota.\n\nmeio da frase.')), L('Texto que para no meio da frase.\n\n<sup>1</sup> Nota.'));
  assert.deepEqual(cortados(L('Espera-\n\nse também.')), L('Espera-se também.'));
});

test('emendar: só as linhas pedidas, com a nota para depois; cortados não mexe em continuação em maiúscula', () => {
  const md = L('Texto do item 24, de acordo com o Pronunciamento Técnico\n\n<sup>1</sup> Nota.\n\nCPC 18 - Investimento.\n\nTítulo em texto\n\nOutro parágrafo.');
  assert.deepEqual(emendar(md, [1]), L('Texto do item 24, de acordo com o Pronunciamento Técnico CPC 18 - Investimento.\n\n<sup>1</sup> Nota.\n\nTítulo em texto\n\nOutro parágrafo.'));
  assert.deepEqual(cortados(md), md);
  assert.deepEqual(emendar(L('a\n\nB\n\nc\n\nD'), [1, 5]), L('a B\n\nc D'), 'várias linhas, de baixo para cima');
  assert.throws(() => emendar(L('a\n\n'), [2]), /vazia/);
});

test('notas: só os números pedidos, nunca item numerado', () => {
  assert.deepEqual(notas(L('1 Nota um.\n2 Nota dois.\n3. Item.'), [1]), L('<sup>1</sup> Nota um.\n2 Nota dois.\n3. Item.'));
});

test('tachados: linha em branco em volta do parágrafo tachado colado', () => {
  assert.deepEqual(tachados(L('- (b) alínea\n<del>4. antigo</del>\n4. novo')), L('- (b) alínea\n\n<del>4. antigo</del>\n\n4. novo'));
});

test('alineas: "(b1)" e "(f1)" ficam no mesmo nível da alínea, sem número do conversor', () => {
  assert.deepEqual(alineas(['3. (b) balanço;', '3. (b1) resultado;', '4. (b2) abrangente;', '- (c) mutações;']),
    ['- (b) balanço;', '- (b1) resultado;', '- (b2) abrangente;', '- (c) mutações;']);
});

test('itens: rótulo de exemplo/apêndice em lista e item que virou título; título numerado legítimo fica', () => {
  assert.deepEqual(itens(['- <del>48A. Tachado.</del>']), ['<del>48A. Tachado.</del>']);
  assert.deepEqual(itens(['33A. Um.', '33B. Dois.', '5C. Três.', '6. Quatro.', '7. Cinco.', '- (a) alínea;', '8. Seis.', '60L Sete.', '60M Oito.']),
    ['33A. Um.', '', '33B. Dois.', '', '5C. Três.', '', '6. Quatro.', '7. Cinco.', '- (a) alínea;', '8. Seis.', '', '60L Sete.', '', '60M Oito.']);
  assert.deepEqual(itens(['Texto.', '- IE55. Exemplo.', '', '- D1. Apêndice.', '', '## IE16. Outro.', '', '## 30. Para ilustrar:', '', '## 1. hedge de valor justo de estoque']),
    ['Texto.', '', 'IE55. Exemplo.', '', 'D1. Apêndice.', '', 'IE16. Outro.', '', '30. Para ilustrar:', '', '## 1. hedge de valor justo de estoque']);
});

test('itens: título de nível 5 ou 6 com rótulo de item também é consertado (o lint acusa nesses níveis)', () => {
  assert.deepEqual(itens(['Texto.', '', '##### 70K. Exemplo:', '', '###### B5. Item.']), ['Texto.', '', '70K. Exemplo:', '', 'B5. Item.']);
});

test('emendadas: separa a alínea emendada na anterior', () => {
  assert.deepEqual(emendadas(L('- (a) primeiro; e (b) segundo.')), L('- (a) primeiro; e\n- (b) segundo.'));
});
