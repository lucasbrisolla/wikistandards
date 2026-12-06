// Ticket 09: proveniência do PDF e divergências aceitas.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { verificarFidelidade } from './fidelidade.mjs';
import { pdfMinimo, repoFalso } from './repo-falso.mjs';
import {
  aceitasDe,
  avisoDeHash,
  hojeIso,
  montarProveniencia,
  rotuloDeRevisao,
  SEM_FONTE,
  sha256,
  situacaoDoHash,
} from './proveniencia.mjs';

const pagina = (corpo, numero) => `${corpo}\n${numero}\nCPC_99(R1)_rev_3`;
const PAGINAS = [pagina('COMITÊ DE PRONUNCIAMENTOS\nTítulo da norma\n1. Texto do primeiro item.', 1), pagina('2. Texto do segundo item.', 2), pagina('3. Fim.', 3)];
const HASH = sha256(Buffer.from('pdf de teste'));
const REGISTRO = { arquivo: 'CPCs/CPC 99.pdf', sha256: HASH, conferido_em: '2026-11-27', revisao: 'CPC_99(R1)_rev_3', sem_explicacao: 0 };

test('hash igual: nada a avisar', () => {
  assert.equal(situacaoDoHash(REGISTRO, HASH), 'igual');
  assert.equal(avisoDeHash(REGISTRO, HASH), null);
});

test('hash diferente: avisa com a data e a revisão registradas', () => {
  const outro = sha256(Buffer.from('pdf de teste, nova revisão'));
  assert.equal(situacaoDoHash(REGISTRO, outro), 'diferente');
  const aviso = avisoDeHash(REGISTRO, outro);
  assert.match(aviso, /PDF mudou/);
  assert.match(aviso, /2026-11-27/);
  assert.match(aviso, /CPC_99\(R1\)_rev_3/);
});

test('"sem fonte": registrado sem PDF; se aparecer um PDF, avisa', () => {
  assert.equal(situacaoDoHash(SEM_FONTE, HASH), 'sem-fonte');
  assert.match(avisoDeHash(SEM_FONTE, HASH), /sem fonte/);
});

test('sem registro: nada a comparar, nada a avisar', () => {
  assert.equal(situacaoDoHash(undefined, HASH), 'sem-registro');
  assert.equal(avisoDeHash(undefined, HASH), null);
});

test('o registro traz arquivo, hash, data, revisão (rodapé do PDF), a contagem sem explicação e os tachados a conferir', () => {
  const resultado = verificarFidelidade(PAGINAS, '# Título da norma\n\n1. Texto do primeiro item.\n2. Texto do segundo item.\n3. Fim.\n');
  const r = montarProveniencia({ arquivo: 'CPCs/CPC 99.pdf', hash: HASH, resultado, data: '2026-11-27', tachados: 2 });
  assert.deepEqual(r, { ...REGISTRO, sem_explicacao: resultado.semExplicacao.length, tachados_a_conferir: 2 });
  assert.equal(r.sem_explicacao, 1); // "comitê de pronunciamentos" só no PDF
});

test('sem rodapé repetido, a revisão é o nome do arquivo', () => {
  assert.equal(rotuloDeRevisao({ ignorados: [] }, 'CPC 99.pdf'), 'CPC 99');
});

test('data em AAAA-MM-DD', () => {
  assert.equal(hojeIso(new Date(2026, 0, 5)), '2026-01-05');
});

// ---------- divergências aceitas ----------

const MD_COM_DIVERGENCIAS = '# Título da norma\n\n1. Texto do primeiro item.\n2. Texto do segundo item extra.\n3. Fim.\n';

test('uma divergência aceita passa a ser explicada, com o motivo', () => {
  const aceitas = [{ pdf: 'COMITÊ DE PRONUNCIAMENTOS', markdown: '', motivo: 'cabeçalho do PDF' }];
  const r = verificarFidelidade(PAGINAS, MD_COM_DIVERGENCIAS, { aceitas });
  assert.equal(r.semExplicacao.length, 1);
  assert.deepEqual(r.semExplicacao[0].depois, ['extra']);
  assert.ok(r.explicadas.some((d) => d.motivo === 'aceita: cabeçalho do PDF'));
  assert.deepEqual(r.aceitasSemUso, []);
});

test('a aceita casa pelas palavras exatas: não desculpa outra diferença', () => {
  const aceitas = [{ pdf: '', markdown: 'outra', motivo: 'x' }];
  const r = verificarFidelidade(PAGINAS, MD_COM_DIVERGENCIAS, { aceitas });
  assert.equal(r.semExplicacao.length, 2);
  assert.deepEqual(r.aceitasSemUso, aceitas, 'a aceita que não casou é apontada');
});

test('uma aceita vale para uma ocorrência só', () => {
  const md = '# Título da norma\n\n1. Texto do primeiro item extra.\n2. Texto do segundo item extra.\n3. Fim.\n';
  const r = verificarFidelidade(PAGINAS, md, { aceitas: [{ pdf: '', markdown: 'extra', motivo: 'x' }] });
  assert.equal(r.semExplicacao.filter((d) => d.depois.join(' ') === 'extra').length, 1);
});

test('aceitasDe lê do estado, e devolve lista vazia quando não há', () => {
  const estado = { divergencias_aceitas: { 'normas/CPCs/CPC_99.md': [{ pdf: 'a', markdown: '', motivo: 'm' }] } };
  assert.equal(aceitasDe(estado, 'normas/CPCs/CPC_99.md').length, 1);
  assert.deepEqual(aceitasDe(estado, 'normas/CPCs/CPC_01.md'), []);
  assert.deepEqual(aceitasDe({}, 'x'), []);
});

// ---------- linha de comando, num repositório de mentira ----------

test('CLI --registrar grava a proveniência; depois, PDF trocado reprova com aviso; sem PDF vira "sem fonte"', (t) => {
  try {
    execFileSync('pdftotext', ['-v'], { stdio: 'ignore' });
  } catch {
    t.skip('sem poppler');
    return;
  }
  const { site, pdfs } = repoFalso('prov-');
  writeFileSync(join(site, 'controle/revisoes.json'), JSON.stringify({ revisados: ['normas/CPCs/CPC_98.md', 'normas/CPCs/CPC_99.md'], tachados: {} }, null, 2));
  writeFileSync(join(site, 'normas/CPCs/CPC_99.md'), '# Norma\n\nTexto da norma.\n');
  writeFileSync(join(site, 'normas/CPCs/CPC_98.md'), '# Outra\n\nSem PDF.\n');
  const pdf = pdfMinimo;
  writeFileSync(join(pdfs, 'CPCs/CPC 99.pdf'), pdf('Norma Texto da norma.'));
  const rodar = (...args) => {
    try {
      return { codigo: 0, saida: execFileSync(process.execPath, ['verificar-fidelidade.mjs', ...args, '--pdfs', pdfs], { encoding: 'utf8', env: { ...process.env, SITE_DIR: site }, stdio: ['ignore', 'pipe', 'pipe'] }) };
    } catch (e) {
      return { codigo: e.status, saida: `${e.stdout}${e.stderr}` };
    }
  };
  const estado = () => JSON.parse(readFileSync(join(site, 'controle/revisoes.json'), 'utf8'));

  const primeira = rodar('--revisados', '--registrar');
  assert.equal(primeira.codigo, 0, primeira.saida);
  const prov = estado().proveniencia;
  assert.equal(prov['normas/CPCs/CPC_98.md'], SEM_FONTE);
  assert.equal(prov['normas/CPCs/CPC_99.md'].arquivo, 'CPCs/CPC 99.pdf');
  assert.equal(prov['normas/CPCs/CPC_99.md'].sem_explicacao, 0);
  assert.equal(prov['normas/CPCs/CPC_99.md'].sha256, sha256(readFileSync(join(pdfs, 'CPCs/CPC 99.pdf'))));
  assert.deepEqual(estado().tachados, {}, 'as outras chaves ficam');
  assert.equal(estado().texto_conferido['normas/CPCs/CPC_99.md'], sha256(readFileSync(join(site, 'normas/CPCs/CPC_99.md'), 'utf8')), 'impressão do Markdown conferido');
  assert.ok(estado().texto_conferido['normas/CPCs/CPC_98.md'], '"sem fonte" também');

  // mesma norma, mesmo PDF: sem aviso
  assert.equal(rodar(join(site, 'normas/CPCs/CPC_99.md')).codigo, 0);

  // PDF trocado (nova revisão com o mesmo texto): avisa e reprova sem --registrar
  writeFileSync(join(pdfs, 'CPCs/CPC 99.pdf'), pdf('Norma Texto da norma. '));
  const mudou = rodar(join(site, 'normas/CPCs/CPC_99.md'));
  assert.equal(mudou.codigo, 1);
  assert.match(mudou.saida, /PDF mudou/);
});
