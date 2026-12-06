// tabelas.mjs: diagnóstico da conta de cada tabela.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { diagnosticar } from './tabelas.mjs';

const d = (pos, antes, depois, pagina = 3) => ({ posicaoDepois: pos, antes, depois, pagina });

test('mostra o que sobra de cada lado na conta da tabela', () => {
  const r = diagnosticar([d(12, ['ano', '1', '$'], []), d(20, [], ['1', 'ano'])], [{ inicio: 10, fim: 30 }]);
  assert.deepEqual(r, [{ faixa: { inicio: 10, fim: 30 }, paginas: [3], soPdf: ['$×1'], soMd: [], grandes: 0 }]);
});

test('divergência longe da tabela não entra; grande colada à tabela é contada à parte', () => {
  const grande = Array.from({ length: 70 }, (_, i) => `x${i}`);
  const r = diagnosticar([d(100, ['a'], []), d(29, grande, [])], [{ inicio: 10, fim: 30 }]);
  assert.deepEqual(r, []);
  const r2 = diagnosticar([d(12, ['a'], []), d(29, grande, [])], [{ inicio: 10, fim: 30 }]);
  assert.equal(r2[0].grandes, 1);
});
