import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cabecalhoDaNorma, estadoDaNorma, montarIndice } from './indice.mjs';

const CAB = '<div class="standard-header">\n  <h1 class="standard-title">CPC 21 (R1) · Demonstração Intermediária</h1>\n</div>\n';

test('cabeçalho: código e título; sem cabeçalho (extração bruta) dá null', () => {
  assert.deepEqual(cabecalhoDaNorma(CAB), { codigo: 'CPC 21 (R1)', titulo: 'Demonstração Intermediária' });
  assert.equal(cabecalhoDaNorma('## NORMA BRASILEIRA DE CONTABILIDADE, NBC TG 47\n'), null);
});

test('estado: concluída, revisada com pendência, bruta', () => {
  assert.equal(estadoDaNorma({ concluido: true, revisado: true }), 'concluida');
  assert.equal(estadoDaNorma({ concluido: false, revisado: true }), 'revisada-com-pendencia');
  assert.equal(estadoDaNorma({ concluido: false, revisado: false }), 'bruta');
});

test('índice: título, estado, <del> contados, Revisões incorporadas com vigência; bruta usa o nome do arquivo', () => {
  const familia = { dir: 'CPCs', nome: 'CPCs' };
  const analises = [
    { path: 'normas/CPCs/CPC_21.md', familia, palavras: 10, revisado: true, concluido: true },
    { path: 'normas/CPCs/CPC_99.md', familia, palavras: 5, revisado: false, concluido: false },
  ];
  const textos = { 'normas/CPCs/CPC_21.md': CAB + '<del>a</del> <del>b</del>', 'normas/CPCs/CPC_99.md': 'texto' };
  const revisoes = [
    { numero: 28, vigencia: 'quando a entidade aplicar o CPC 51', normas: { 'normas/CPCs/CPC_21.md': 'incorporada', 'normas/CPCs/CPC_99.md': 'pendente' } },
  ];
  const { familias, normas } = montarIndice(analises, (p) => textos[p], revisoes);
  assert.deepEqual(familias, [{ nome: 'CPCs', total: 2, concluidas: 1 }]);
  assert.deepEqual(normas[0], {
    arquivo: 'normas/CPCs/CPC_21.md', familia: 'CPCs', codigo: 'CPC 21 (R1)', titulo: 'Demonstração Intermediária', estado: 'concluida',
    palavras: 10, trechos_revogados: 2, revisoes_do_cpc: [{ numero: 28, vigencia: 'quando a entidade aplicar o CPC 51' }],
  });
  assert.deepEqual([normas[1].codigo, normas[1].titulo, normas[1].estado, normas[1].revisoes_do_cpc], ['CPC_99', null, 'bruta', []]);
});
