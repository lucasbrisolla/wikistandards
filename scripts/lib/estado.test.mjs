// Estado editorial: testes pela interface (operações sobre um repositório temporário).
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { estadoEditorial, SEM_FONTE } from './estado.mjs';

const N2 = 'normas/CPCs/CPC_2.md';
const N10 = 'normas/CPCs/CPC_10.md';
const CONFERENCIA = {
  arquivo: 'CPCs/CPC 10.pdf',
  sha256: 'a'.repeat(64),
  conferido_em: '2026-11-29',
  revisao: 'CPC_10_rev_1',
  sem_explicacao: 0,
  tachados_a_conferir: 0,
};

function repo(controle) {
  const raiz = mkdtempSync(join(tmpdir(), 'estado-'));
  mkdirSync(join(raiz, 'normas', 'CPCs'), { recursive: true });
  mkdirSync(join(raiz, 'controle'));
  for (const n of [N2, N10]) writeFileSync(join(raiz, n), '# Norma\n');
  if (controle !== undefined) writeFileSync(join(raiz, 'controle', 'revisoes.json'), typeof controle === 'string' ? controle : JSON.stringify(controle));
  return { raiz, arquivo: () => readFileSync(join(raiz, 'controle', 'revisoes.json'), 'utf8'), estado: estadoEditorial(raiz) };
}

test('ler preenche as seções que faltam e anexa as Revisões do CPC', () => {
  const r = repo({ revisados: [N10] });
  writeFileSync(join(r.raiz, 'controle', 'revisoes-do-cpc.json'), JSON.stringify({ revisoes: [{ numero: 28 }] }));
  assert.deepEqual(r.estado.ler(), {
    revisados: [N10],
    tachados: {},
    excecoes_sumario: {},
    proveniencia: {},
    divergencias_aceitas: {},
    texto_conferido: {},
    revisoes_cpc: [{ numero: 28 }],
  });
  assert.deepEqual(repo().estado.ler().revisados, [], 'sem arquivo: tudo vazio');
});

test('gravar é canônico: ordem numérica das normas, seções em ordem fixa, _leia no topo, quebra de linha no fim', () => {
  const r = repo({ tachados: { [N10]: 3, [N2]: 1 }, revisados: [N10], _leia: 'comentário' });
  r.estado.marcarRevisada(N2);
  const texto = r.arquivo();
  assert.ok(texto.endsWith('}\n'));
  const json = JSON.parse(texto);
  assert.deepEqual(Object.keys(json), ['_leia', 'revisados', 'tachados', 'excecoes_sumario', 'proveniencia', 'divergencias_aceitas', 'texto_conferido']);
  assert.deepEqual(json.revisados, [N2, N10], 'CPC 2 antes de CPC 10');
  assert.deepEqual(Object.keys(json.tachados), [N2, N10]);
  assert.ok(!('revisoes_cpc' in json), 'o registro de Revisões não é gravado aqui');
});

test('a ordem de entrada não muda a saída, e regravar não muda nada', () => {
  const a = repo({ revisados: [N10, N2], tachados: { [N10]: 1 } });
  const b = repo({ tachados: { [N10]: 1 }, revisados: [N2, N10] });
  a.estado.normalizar();
  b.estado.normalizar();
  assert.equal(a.arquivo(), b.arquivo());
  const antes = a.arquivo();
  a.estado.normalizar();
  assert.equal(a.arquivo(), antes);
});

test('marcarRevisada não duplica; registrarTachados com 0 tira a norma do mapa', () => {
  const r = repo({ revisados: [N2] });
  r.estado.marcarRevisada(N2);
  r.estado.registrarTachados(N10, 4);
  assert.deepEqual(r.estado.ler().revisados, [N2]);
  assert.deepEqual(r.estado.ler().tachados, { [N10]: 4 });
  r.estado.registrarTachados(N10, 0);
  assert.deepEqual(r.estado.ler().tachados, {});
});

test('aceitarDivergencias acrescenta às que já existem, na ordem', () => {
  const r = repo({ divergencias_aceitas: { [N10]: [{ pdf: 'a', markdown: '', motivo: 'm1' }] } });
  r.estado.aceitarDivergencias(N10, [{ pdf: '', markdown: 'b', motivo: 'm2' }]);
  assert.deepEqual(r.estado.ler().divergencias_aceitas[N10].map((a) => a.motivo), ['m1', 'm2']);
});

test('registrarConferencia grava o registro (ou "sem fonte") e devolve o estado novo', () => {
  const r = repo({});
  const novo = r.estado.registrarConferencia(N10, CONFERENCIA);
  assert.deepEqual(novo.proveniencia[N10], CONFERENCIA);
  r.estado.registrarConferencia(N2, SEM_FONTE);
  assert.deepEqual(Object.keys(r.estado.ler().proveniencia), [N2, N10]);
});

test('dado inválido é recusado com mensagem clara e o arquivo não muda', () => {
  const r = repo({ revisados: [N10] });
  const antes = r.arquivo();
  assert.throws(() => r.estado.registrarConferencia(N10, { ...CONFERENCIA, sem_explicacao: -1 }), /sem_explicacao/);
  assert.throws(() => r.estado.registrarConferencia(N10, { ...CONFERENCIA, conferido_em: '29/11/2026' }), /conferido_em/);
  assert.throws(() => r.estado.aceitarDivergencias(N10, [{ pdf: 'a', markdown: '' }]), /motivo/);
  assert.throws(() => r.estado.registrarTachados(N10, -2), /tachados/);
  assert.throws(() => r.estado.marcarRevisada('normas/CPCs/CPC_99.md'), /não existe/);
  assert.equal(r.arquivo(), antes);
});

test('gravação atômica: nenhum arquivo temporário sobra na pasta do controle', () => {
  const r = repo({});
  r.estado.marcarRevisada(N10);
  r.estado.registrarTachados(N10, 2);
  assert.deepEqual(readdirSync(join(r.raiz, 'controle')), ['revisoes.json']);
});

test('uma seção desconhecida é preservada, depois das conhecidas', () => {
  const r = repo({ outra: { x: 1 }, revisados: [] });
  r.estado.marcarRevisada(N10);
  assert.deepEqual(Object.keys(JSON.parse(r.arquivo())).at(-1), 'outra');
  assert.deepEqual(JSON.parse(r.arquivo()).outra, { x: 1 });
});

test('registrarConferencia guarda a impressão digital do Markdown conferido, também em "sem fonte"', async () => {
  const { createHash } = await import('node:crypto');
  const r = repo({});
  writeFileSync(join(r.raiz, N10), '# Norma 10\n\nTexto.\n');
  r.estado.registrarConferencia(N10, CONFERENCIA);
  r.estado.registrarConferencia(N2, SEM_FONTE);
  const hash = (n) => createHash('sha256').update(readFileSync(join(r.raiz, n), 'utf8')).digest('hex');
  assert.deepEqual(r.estado.ler().texto_conferido, { [N2]: hash(N2), [N10]: hash(N10) });
  assert.deepEqual(Object.keys(JSON.parse(r.arquivo())).at(-1), 'texto_conferido', 'seção nova depois das outras conhecidas');
});

test('outras operações não mexem na impressão registrada', () => {
  const r = repo({});
  r.estado.registrarConferencia(N10, CONFERENCIA);
  const antes = r.estado.ler().texto_conferido[N10];
  writeFileSync(join(r.raiz, N10), '# Mudou\n');
  r.estado.marcarRevisada(N10);
  r.estado.registrarTachados(N10, 1);
  assert.equal(r.estado.ler().texto_conferido[N10], antes);
});

test('ciclo: registrar, editar o Markdown, o lint acusa conferência velha; registrar de novo, o lint limpa', async () => {
  const { lintar } = await import('./normas.mjs');
  const r = repo({ revisados: [N10] });
  const md = join(r.raiz, N10);
  const lint = () => lintar(N10, readFileSync(md, 'utf8'), r.estado.ler()).filter((p) => p.regra === 'conferencia-velha').map((p) => p.nivel);
  r.estado.registrarConferencia(N10, CONFERENCIA);
  assert.deepEqual(lint(), []);
  writeFileSync(md, '# Norma\n\nTexto novo da Revisão.\n');
  assert.deepEqual(lint(), ['erro']);
  r.estado.registrarConferencia(N10, CONFERENCIA);
  assert.deepEqual(lint(), []);
});

test('aceitarDivergencias com a conferência recalculada grava as duas coisas juntas, com a impressão', () => {
  const r = repo({ revisados: [N10], proveniencia: { [N10]: { ...CONFERENCIA, sem_explicacao: 2 } } });
  const novo = r.estado.aceitarDivergencias(N10, [{ pdf: 'a', markdown: '', motivo: 'm' }], CONFERENCIA);
  assert.equal(novo.divergencias_aceitas[N10].length, 1);
  assert.equal(novo.proveniencia[N10].sem_explicacao, 0);
  assert.match(novo.texto_conferido[N10], /^[0-9a-f]{64}$/);
});

test('aceitarDivergencias com conferência inválida não grava nada (nem as aceitas)', () => {
  const r = repo({ revisados: [N10] });
  const antes = r.arquivo();
  assert.throws(() => r.estado.aceitarDivergencias(N10, [{ pdf: 'a', markdown: '', motivo: 'm' }], { ...CONFERENCIA, sha256: 'x' }), /sha256/);
  assert.equal(r.arquivo(), antes);
});

// ---------- incorporar Revisão: só com a conferência em dia ----------

function comRevisao(r, situacao = 'pendente') {
  writeFileSync(
    join(r.raiz, 'controle', 'revisoes-do-cpc.json'),
    `${JSON.stringify({ _leia: 'x', revisoes: [{ numero: 28, normas: { [N10]: situacao, [N2]: 'pendente' } }] }, null, 2)}\n`,
  );
  return () => readFileSync(join(r.raiz, 'controle', 'revisoes-do-cpc.json'), 'utf8');
}

test('incorporarRevisao marca a norma como incorporada quando a conferência está em dia', () => {
  const r = repo({ revisados: [N10] });
  const registro = comRevisao(r);
  r.estado.registrarConferencia(N10, CONFERENCIA);
  r.estado.incorporarRevisao(28, N10);
  const json = JSON.parse(registro());
  assert.equal(json.revisoes[0].normas[N10], 'incorporada');
  assert.equal(json.revisoes[0].normas[N2], 'pendente', 'as outras normas não mudam');
  assert.equal(json._leia, 'x');
  assert.ok(registro().endsWith('}\n'));
});

test('incorporarRevisao recusa conferência velha (texto mudou) ou sem impressão, sem gravar', () => {
  const r = repo({ revisados: [N10], proveniencia: { [N10]: CONFERENCIA } });
  const registro = comRevisao(r);
  const antes = registro();
  assert.throws(() => r.estado.incorporarRevisao(28, N10), /conferência.*(velha|sem impressão)/);
  r.estado.registrarConferencia(N10, CONFERENCIA);
  writeFileSync(join(r.raiz, N10), '# Texto da Revisão\n');
  assert.throws(() => r.estado.incorporarRevisao(28, N10), /conferência velha/);
  assert.equal(registro(), antes);
});

test('incorporarRevisao em norma ainda sem conferência (crua) é permitido', () => {
  const r = repo({});
  const registro = comRevisao(r);
  r.estado.incorporarRevisao(28, N2);
  assert.equal(JSON.parse(registro()).revisoes[0].normas[N2], 'incorporada');
});

test('incorporarRevisao recusa Revisão inexistente ou norma que ela não altera', () => {
  const r = repo({});
  comRevisao(r);
  assert.throws(() => r.estado.incorporarRevisao(99, N10), /Revisão 99/);
  writeFileSync(join(r.raiz, 'normas/CPCs/CPC_3.md'), '# x\n');
  assert.throws(() => r.estado.incorporarRevisao(28, 'normas/CPCs/CPC_3.md'), /não altera/);
});

test('conferenciaVelha diz se a norma precisa ser conferida de novo', () => {
  const r = repo({ revisados: [N10] });
  assert.equal(r.estado.conferenciaVelha(N10), null, 'sem conferência: nada a comparar');
  r.estado.registrarConferencia(N10, CONFERENCIA);
  assert.equal(r.estado.conferenciaVelha(N10), null);
  writeFileSync(join(r.raiz, N10), '# mudou\n');
  assert.match(r.estado.conferenciaVelha(N10), /velha/);
});

// ---------- situação da conferência: uma conta só, usada pelo lint e pelo estado ----------

test('situacaoDaConferencia: sem conferência, sem impressão, velha ou em dia', async () => {
  const { situacaoDaConferencia, impressaoDoTexto } = await import('./estado.mjs');
  const texto = '# x\n';
  assert.equal(situacaoDaConferencia({ proveniencia: {} }, N10, texto), null);
  assert.equal(situacaoDaConferencia({ proveniencia: { [N10]: SEM_FONTE } }, N10, texto), 'sem-impressao');
  const comImpressao = (t) => ({ proveniencia: { [N10]: CONFERENCIA }, texto_conferido: { [N10]: impressaoDoTexto(t) } });
  assert.equal(situacaoDaConferencia(comImpressao(texto), N10, texto), 'em-dia');
  assert.equal(situacaoDaConferencia(comImpressao('outro'), N10, texto), 'velha');
});

// ---------- concluir: simula, valida e grava numa escrita só ----------

test('concluir grava revisada, tachados, conferência e impressão numa escrita só', () => {
  const r = repo({});
  const res = r.estado.concluir(N10, { registro: CONFERENCIA, dels: 2 });
  assert.equal(res.ok, true);
  const e = r.estado.ler();
  assert.deepEqual(e.revisados, [N10]);
  assert.equal(e.tachados[N10], 2);
  assert.deepEqual(e.proveniencia[N10], CONFERENCIA);
  assert.match(e.texto_conferido[N10], /^[0-9a-f]{64}$/);
});

test('concluir passa ao validador o estado como ficaria; com problema, não grava nada', () => {
  const r = repo({ revisados: [N2] });
  writeFileSync(join(r.raiz, 'controle', 'revisoes-do-cpc.json'), JSON.stringify({ revisoes: [{ numero: 28, normas: { [N10]: 'pendente' } }] }));
  const antes = r.arquivo();
  let visto;
  const res = r.estado.concluir(N10, { registro: CONFERENCIA, dels: 1 }, (simulado) => {
    visto = simulado;
    return ['defeito qualquer'];
  });
  assert.deepEqual(res, { ok: false, problemas: ['defeito qualquer'] });
  assert.deepEqual(visto.revisados, [N2, N10]);
  assert.equal(visto.tachados[N10], 1);
  assert.match(visto.texto_conferido[N10], /^[0-9a-f]{64}$/);
  assert.deepEqual(visto.revisoes_cpc.map((x) => x.numero), [28], 'o validador vê também o registro de Revisões (aviso revisao-pendente)');
  assert.equal(r.arquivo(), antes);
});

test('concluir com conferência inválida é recusado antes de validar', () => {
  const r = repo({});
  assert.throws(() => r.estado.concluir(N10, { registro: { ...CONFERENCIA, sha256: 'x' }, dels: 0 }), /sha256/);
});
