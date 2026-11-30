// Itens: gramática de rótulos e o defeito "item como lista ou título" (achar + consertar no mesmo módulo).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ehItem, ehRotuloDeLetra, itemEmLista } from './itens.mjs';

test('gramática: item de letra, item com letra, item numerado e item sem ponto', () => {
  for (const l of ['B24. Texto.', 'IE3. Texto.', '33B. Texto.', '6. Texto.', '60M Ao aplicar', '<del>48A. Revogado.</del>']) assert.ok(ehItem(l), l);
  for (const l of ['Texto comum.', '- (a) alínea;', 'CPC 18 - Investimento', '2025 foi o ano', '(b) alínea']) assert.ok(!ehItem(l), l);
  assert.ok(ehRotuloDeLetra('B24. Texto.') && ehRotuloDeLetra('<del>C3. x</del>'));
  assert.ok(!ehRotuloDeLetra('33B. Texto.') && !ehRotuloDeLetra('6. Texto.'));
});

const DEFEITOS = [
  ['- B1. Item.', 'B1. Item.'],
  ['- 46A. Item.', '46A. Item.'],
  ['- 60L A Revisão de Pronunciamentos', '60L A Revisão de Pronunciamentos'],
  ['- <del>48A. Revogado.</del>', '<del>48A. Revogado.</del>'],
  ['### 70K. A título de ilustração:', '70K. A título de ilustração:'],
  ['## IE16. Outro.', 'IE16. Outro.'],
  ['##### 70K. Exemplo:', '70K. Exemplo:'],
  ['###### B5. Item.', 'B5. Item.'],
  ['## 30. Para ilustrar:', '30. Para ilustrar:'],
];
const LEGITIMOS = ['## 1. hedge de valor justo de estoque', '- (a) alínea;', '- 5. lista numerada', '## Objetivo:', '- CPC 18 - Investimento', '# 70K. título de página', 'B1. Item já certo.'];

test('achar acusa cada forma do defeito e nenhuma linha legítima', () => {
  for (const [l] of DEFEITOS) assert.ok(itemEmLista.achar(l), l);
  for (const l of LEGITIMOS) assert.ok(!itemEmLista.achar(l), l);
});

test('consertar tira só o marcador; linha legítima fica igual', () => {
  for (const [l, certo] of DEFEITOS) assert.equal(itemEmLista.consertar(l), certo, l);
  for (const l of LEGITIMOS) assert.equal(itemEmLista.consertar(l), l, l);
});

test('propriedade: consertado, o defeito some; consertar de novo não muda nada', () => {
  for (const [l] of [...DEFEITOS, ...LEGITIMOS.map((x) => [x])]) {
    const uma = itemEmLista.consertar(l);
    assert.ok(!itemEmLista.achar(uma), l);
    assert.equal(itemEmLista.consertar(uma), uma, l);
  }
});

// ---------- item colado no parágrafo de cima ----------

const { itemColado } = await import('./itens.mjs');
const COLADOS = [
  ['B23. Texto.', 'B24. Outro.'],
  ['33A. Um.', '33B. Dois.'],
  ['5C. Texto.', '6. Outro.'],
  ['60L Texto.', '60M Outro.'],
  ['Parágrafo.', '12. Item.'],
  ['- (a) alínea;', 'B2. Item seguinte.'],
  ['“50. O valor depreciável', '51. O valor residual'],
  ['<del>6. Revogado.</del> (Eliminado pela Revisão CPC 13)', '<del>7. Também revogado.</del>'], // "<del>6." não é lista
  ['61. Item em vigor. (Alterado pela Revisão CPC 13)', '<del>62. Versão antiga.</del>'], // "<del>62." não abre lista
];
const SEPARADOS = [
  ['3. Texto.', '4. Outro.'], // lista numerada: o site mostra certo
  ['- (b) alínea;', '5. Item.'],
  ['  - (ii) romana;', '6. Item.'],
  ['### Título', '5. Item.'],
  ['| a | b |', 'B1. Item.'],
  ['<td>x</td>', 'B1. Item.'],
  ['5A. Texto.', '', '6. Outro.'],
];

test('item colado: achar devolve a linha do item (0-based) só quando ele gruda no de cima', () => {
  for (const ls of COLADOS) assert.deepEqual(itemColado.achar(ls), [1], ls.join(' / '));
  for (const ls of SEPARADOS) assert.deepEqual(itemColado.achar(ls), [], ls.join(' / '));
});

test('item colado: consertar põe linha em branco antes do item; o resto fica igual', () => {
  assert.deepEqual(itemColado.consertar(['33A. Um.', '33B. Dois.', '5C. Três.', '6. Quatro.', '7. Cinco.']), ['33A. Um.', '', '33B. Dois.', '', '5C. Três.', '', '6. Quatro.', '7. Cinco.']);
  for (const ls of SEPARADOS) assert.deepEqual(itemColado.consertar(ls), ls, ls.join(' / '));
});

test('item colado, propriedade: consertado não é acusado; consertar de novo não muda nada', () => {
  for (const ls of [...COLADOS, ...SEPARADOS]) {
    const uma = itemColado.consertar(ls);
    assert.deepEqual(itemColado.achar(uma), [], ls.join(' / '));
    assert.deepEqual(itemColado.consertar(uma), uma, ls.join(' / '));
  }
});

// ---------- tachado colado a um item vizinho ----------

const { tachadoColado } = await import('./itens.mjs');

test('tachado colado: item numerado logo depois de linha tachada; parágrafo tachado logo depois de alínea', () => {
  assert.deepEqual(tachadoColado.achar(['<del>4. antigo</del>', '4. novo']), [1]);
  assert.deepEqual(tachadoColado.achar(['- (b) alínea', '<del>4. antigo</del>']), [1]);
  assert.deepEqual(tachadoColado.achar(['<del>texto</del>', '1. primeiro item']), [], '"1." pode interromper o parágrafo');
  assert.deepEqual(tachadoColado.achar(['<del>- (a) velha</del>', '- (a) nova']), [], 'alínea tachada em lista não é defeito');
  assert.deepEqual(tachadoColado.achar(['- (b) alínea', '<del>- (c) velha</del>']), [], 'alínea tachada logo depois de alínea, na mesma lista');
  assert.deepEqual(tachadoColado.consertar(['- (b) alínea', '<del>4. antigo</del>', '4. novo']), ['- (b) alínea', '', '<del>4. antigo</del>', '', '4. novo']);
  for (const ls of [['<del>4. antigo</del>', '4. novo'], ['- (b) alínea', '<del>4. antigo</del>'], ['<del>- (a) velha</del>', '- (a) nova']]) {
    const uma = tachadoColado.consertar(ls);
    assert.deepEqual(tachadoColado.achar(uma), []);
    assert.deepEqual(tachadoColado.consertar(uma), uma);
  }
});
