// Norma grande estourava o limite de diferenças e o verificador dizia "11% de similaridade" em silêncio.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { compararPalavras, compararPalavrasEscalando, LIMITES_DE_DIFERENCAS } from './repo.mjs';
import { formatarRelatorio, verificarFidelidade } from './fidelidade.mjs';

// texto A de n palavras; B troca 1 palavra a cada 3 (n/3 trocas = n/3 remoções + n/3 adições de distância)
const palavras = (n) => Array.from({ length: n }, (_, i) => `p${i}`);
const par = (n) => {
  const a = palavras(n);
  const b = a.map((w, i) => (i % 3 === 0 ? `x${i}` : w));
  return [a.join(' '), b.join(' ')];
};

test('limite padrão estoura, a escalada alinha, e diz o limite usado', () => {
  const [a, b] = par(9000); // distância ~6000: acima de 4000, abaixo de 16000
  assert.equal(compararPalavras(a, b, { maxD: LIMITES_DE_DIFERENCAS[0] }).truncado, true);
  const r = compararPalavrasEscalando(a, b);
  assert.equal(r.truncado, false);
  assert.equal(r.maxDUsado, LIMITES_DE_DIFERENCAS[1]);
});

test('texto pequeno e parecido não escala', () => {
  const [a, b] = par(60);
  assert.equal(compararPalavrasEscalando(a, b).maxDUsado, LIMITES_DE_DIFERENCAS[0]);
});

test('maxD explícito vale sozinho: sem escalada', () => {
  const [a, b] = par(9000);
  const r = compararPalavrasEscalando(a, b, { maxD: 4000 });
  assert.equal(r.truncado, true);
  assert.equal(r.maxDUsado, 4000);
});

test('o verificador escala sozinho e o relatório avisa; truncado de verdade avisa o limite final', () => {
  const [a, b] = par(9000);
  const r = verificarFidelidade([a], b);
  assert.equal(r.truncado, false);
  assert.equal(r.maxDUsado, LIMITES_DE_DIFERENCAS[1]);
  assert.match(formatarRelatorio(r, { nome: 'teste' }), /limite de diferenças subiu de 4\.000 para 16\.000/);
  const fixo = verificarFidelidade([a], b, { maxD: 4000 });
  assert.equal(fixo.truncado, true);
  assert.match(formatarRelatorio(fixo, { nome: 'teste' }), /truncada mesmo com o limite de diferenças em 4\.000/);
});
