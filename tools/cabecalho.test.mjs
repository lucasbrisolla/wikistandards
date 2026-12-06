// cabecalho.mjs: leitura da p.1 e montagem do resumo do standard-header.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { lerAbertura, montarResumo } from './cabecalho.mjs';

const P1 = `COMITÊ DE PRONUNCIAMENTOS CONTÁBEIS
PRONUNCIAMENTO TÉCNICO CPC 16 (R1)
Estoques
Correlação às Normas Internacionais de Contabilidade − IAS 2 (IASB)
* Termos de uso
Correlação falsa depois dos termos`;

test('lê Comitê, tipo, código e Correlação até os Termos de uso', () => {
  assert.deepEqual(lerAbertura(P1), {
    orgao: 'Comitê de Pronunciamentos Contábeis',
    tipo: 'Pronunciamento Técnico',
    codigo: 'CPC 16 (R1)',
    correlacao: 'Correlação às Normas Internacionais de Contabilidade – IAS 2 (IASB)',
  });
});

test('o resumo põe a norma internacional em negrito e junta com ·', () => {
  assert.equal(
    montarResumo(lerAbertura(P1)),
    'Comitê de Pronunciamentos Contábeis · Pronunciamento Técnico · Correlação às Normas Internacionais de Contabilidade – <strong>IAS 2</strong> (IASB)',
  );
});

test('sem Correlação, o resumo fica com Comitê e tipo; o Sumário encerra a abertura', () => {
  const a = lerAbertura('COMITÊ DE PRONUNCIAMENTOS CONTÁBEIS\nPRONUNCIAMENTO TÉCNICO CPC 09 (R1)\nDEMONSTRAÇÃO\nSumário\nCorrelação x');
  assert.equal(a.correlacao, undefined);
  assert.equal(montarResumo(a), 'Comitê de Pronunciamentos Contábeis · Pronunciamento Técnico');
});

test('Correlação emendada no título e quebrada em duas linhas (CPC 18); só o travessão da Correlação é trocado', () => {
  const a = lerAbertura(
    'COMITÊ DE PRONUNCIAMENTOS CONTÁBEIS\nPRONUNCIAMENTO TÉCNICO CPC 18 (R3)\nInvestimento em Coligada Correlação às\nNormas Internacionais de Contabilidade - IAS 27 (IASB - BV 2012)\n* Termos de uso',
  );
  assert.equal(a.correlacao, 'Correlação às Normas Internacionais de Contabilidade – IAS 27 (IASB - BV 2012)');
});
