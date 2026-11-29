// Linha de comando do estado editorial: um teste por subcomando, num repositório temporário (--raiz).
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const CLI = fileURLToPath(new URL('./estado.mjs', import.meta.url));
const N = 'normas/CPCs/CPC_10.md';
const CONFERENCIA = { arquivo: 'CPCs/CPC 10.pdf', sha256: 'a'.repeat(64), conferido_em: '2026-11-29', revisao: 'r', sem_explicacao: 0, tachados_a_conferir: 0 };

function repo() {
  const raiz = mkdtempSync(join(tmpdir(), 'estado-cli-'));
  mkdirSync(join(raiz, 'normas', 'CPCs'), { recursive: true });
  mkdirSync(join(raiz, 'controle'));
  writeFileSync(join(raiz, N), '# Norma\n\n<del>1. Velho.</del>\n\n1. Novo.\n');
  writeFileSync(join(raiz, 'controle', 'revisoes.json'), '{}\n');
  writeFileSync(join(raiz, 'controle', 'revisoes-do-cpc.json'), `${JSON.stringify({ revisoes: [{ numero: 28, normas: { [N]: 'pendente' } }] }, null, 2)}\n`);
  const rodar = (...args) => {
    const r = spawnSync(process.execPath, [CLI, ...args, '--raiz', raiz], { encoding: 'utf8' });
    return { codigo: r.status, saida: `${r.stdout}${r.stderr}` };
  };
  const json = (arq) => JSON.parse(readFileSync(join(raiz, 'controle', arq), 'utf8'));
  return { raiz, rodar, json };
}

test('marcar-revisada', () => {
  const r = repo();
  assert.equal(r.rodar('marcar-revisada', N).codigo, 0);
  assert.deepEqual(r.json('revisoes.json').revisados, [N]);
});

test('registrar-tachados: com número, ou contando os <del> do arquivo', () => {
  const r = repo();
  assert.equal(r.rodar('registrar-tachados', N, '3').codigo, 0);
  assert.equal(r.json('revisoes.json').tachados[N], 3);
  assert.equal(r.rodar('registrar-tachados', N).codigo, 0);
  assert.equal(r.json('revisoes.json').tachados[N], 1);
});

test('conferencia-velha: código 1 e o motivo quando o texto mudou; 0 quando em dia', async () => {
  const r = repo();
  const { estadoEditorial } = await import('./lib/estado.mjs');
  estadoEditorial(r.raiz).registrarConferencia(N, CONFERENCIA);
  estadoEditorial(r.raiz).marcarRevisada(N);
  assert.equal(r.rodar('conferencia-velha').codigo, 0);
  writeFileSync(join(r.raiz, N), '# mudou\n');
  const velha = r.rodar('conferencia-velha');
  assert.equal(velha.codigo, 1);
  assert.match(velha.saida, /CPC_10\.md: conferência velha/);
});

test('incorporar-revisao: recusa conferência velha com código 1; em dia, marca incorporada', async () => {
  const r = repo();
  const { estadoEditorial } = await import('./lib/estado.mjs');
  const estado = estadoEditorial(r.raiz);
  estado.registrarConferencia(N, CONFERENCIA);
  writeFileSync(join(r.raiz, N), '# texto da Revisão\n');
  const recusa = r.rodar('incorporar-revisao', '28', N);
  assert.equal(recusa.codigo, 1);
  assert.match(recusa.saida, /confira de novo/);
  assert.equal(r.json('revisoes-do-cpc.json').revisoes[0].normas[N], 'pendente');
  estado.registrarConferencia(N, CONFERENCIA);
  assert.equal(r.rodar('incorporar-revisao', '28', N).codigo, 0);
  assert.equal(r.json('revisoes-do-cpc.json').revisoes[0].normas[N], 'incorporada');
});

test('uso errado ou dado inválido: código diferente de zero e mensagem clara', () => {
  const r = repo();
  assert.equal(r.rodar().codigo, 2);
  assert.equal(r.rodar('nao-existe').codigo, 2);
  const invalido = r.rodar('registrar-tachados', N, '-1');
  assert.equal(invalido.codigo, 1);
  assert.match(invalido.saida, /tachados/);
  assert.equal(r.rodar('marcar-revisada', 'normas/CPCs/CPC_77.md').codigo, 1);
});
