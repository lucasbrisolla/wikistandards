// base.mjs: comparação do acervo com a base salva.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { compararComBase, resumoDoLote } from './base.mjs';

test('o resumo guarda o nº sem explicação e se a comparação foi truncada; sem PDF fica de fora', () => {
  const lote = { itens: [{ nome: 'CPC 01', resultado: { semExplicacao: [1, 2], truncado: false } }, { nome: 'ICPC 01', status: 'sem-fonte' }] };
  assert.deepEqual(resumoDoLote(lote), { 'CPC 01': { sem: 2, truncada: false } });
});

test('melhora não reprova; piora reprova; norma nova não conta', () => {
  const base = { A: { sem: 5, truncada: false }, B: { sem: 2, truncada: false } };
  const c = compararComBase({ A: { sem: 3, truncada: false }, B: { sem: 2, truncada: false }, C: { sem: 9, truncada: false } }, base);
  assert.deepEqual(c.melhoraram, [{ nome: 'A', de: 5, para: 3 }]);
  assert.equal(c.reprova, false);
  assert.equal(compararComBase({ A: { sem: 6, truncada: false } }, base).reprova, true);
});

test('comparação truncada sem divergência reprova, mesmo sem base', () => {
  const c = compararComBase({ PME: { sem: 0, truncada: true } }, {});
  assert.deepEqual(c.truncadasLimpas, ['PME']);
  assert.equal(c.reprova, true);
});
