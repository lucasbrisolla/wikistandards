// concluir: fecha a norma pelas operações do estado editorial, sem gravar nada se ela não passar.
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { concluirNorma } from './concluir.mjs';
import { estadoEditorial, SEM_FONTE } from './repo.mjs';

const NORMA = 'normas/CPCs/CPC_99.md';
const CABECALHO = '<div class="standard-header">\n  <h1 class="standard-title">CPC 99 · Teste</h1>\n  <p class="standard-summary">Pronunciamento</p>\n</div>\n\n';
const REGISTRO = (sem) => ({ arquivo: 'CPCs/CPC 99.pdf', sha256: 'a'.repeat(64), conferido_em: '2026-11-29', revisao: 'r', sem_explicacao: sem, tachados_a_conferir: 0 });

function repo(texto) {
  const raiz = mkdtempSync(join(tmpdir(), 'concluir-'));
  mkdirSync(join(raiz, 'normas', 'CPCs'), { recursive: true });
  mkdirSync(join(raiz, 'controle'));
  writeFileSync(join(raiz, NORMA), texto);
  writeFileSync(join(raiz, 'controle', 'revisoes.json'), '{}\n');
  const controle = () => readFileSync(join(raiz, 'controle', 'revisoes.json'), 'utf8');
  return { arquivo: join(raiz, NORMA), estado: estadoEditorial(raiz), controle };
}

test('norma fiel e sem erro de lint: marca revisada, registra <del>, conferência e impressão', () => {
  const r = repo(`${CABECALHO}1. Texto.\n\n<del>2. Revogado.</del>\n`);
  const res = concluirNorma({ arquivo: r.arquivo, norma: NORMA, estado: r.estado, medir: () => REGISTRO(0) });
  assert.equal(res.ok, true, JSON.stringify(res.problemas));
  const e = r.estado.ler();
  assert.deepEqual(e.revisados, [NORMA]);
  assert.equal(e.tachados[NORMA], 1);
  assert.equal(e.proveniencia[NORMA].sem_explicacao, 0);
  assert.match(e.texto_conferido[NORMA], /^[0-9a-f]{64}$/);
});

test('"sem fonte" (sem PDF) também conclui', () => {
  const r = repo(`${CABECALHO}1. Texto.\n`);
  assert.equal(concluirNorma({ arquivo: r.arquivo, norma: NORMA, estado: r.estado, medir: () => SEM_FONTE }).ok, true);
  assert.equal(r.estado.ler().proveniencia[NORMA], SEM_FONTE);
});

test('divergência sem explicação: recusa com a contagem e não grava nada', () => {
  const r = repo(`${CABECALHO}1. Texto.\n`);
  const antes = r.controle();
  const res = concluirNorma({ arquivo: r.arquivo, norma: NORMA, estado: r.estado, medir: () => REGISTRO(3) });
  assert.equal(res.ok, false);
  assert.match(res.problemas.join('\n'), /3 divergência\(s\) sem explicação/);
  assert.equal(r.controle(), antes);
});

test('defeito que só vira erro em norma concluída (item como lista): recusa e não grava nada', () => {
  const r = repo(`${CABECALHO}1. Texto.\n\n- 46A. Item que virou lista.\n`);
  const antes = r.controle();
  const res = concluirNorma({ arquivo: r.arquivo, norma: NORMA, estado: r.estado, medir: () => REGISTRO(0) });
  assert.equal(res.ok, false);
  assert.match(res.problemas.join('\n'), /item-em-lista/);
  assert.equal(r.controle(), antes);
});
