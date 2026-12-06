import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { localizarPdf } from './fonte.mjs';
import { codigoDeSaida, formatarItem, formatarResumo, listarNormas, verificarLote } from './lote.mjs';

const CLI = fileURLToPath(new URL('./verificar-fidelidade.mjs', import.meta.url));

/** Cria normas/<família>/<arquivo>.md e, quando há `pdf`, pdfs/<família>/<nome com espaço>.pdf (vazio). */
function montar(especificacao) {
  const raiz = mkdtempSync(join(tmpdir(), 'lote-'));
  const pdfs = join(raiz, 'pdfs');
  const normas = join(raiz, 'normas');
  const textosDoPdf = new Map();
  for (const { familia, nome, md, pdf } of especificacao) {
    mkdirSync(join(normas, familia), { recursive: true });
    writeFileSync(join(normas, familia, `${nome}.md`), md);
    if (pdf !== undefined) {
      mkdirSync(join(pdfs, familia), { recursive: true });
      const caminhoPdf = join(pdfs, familia, `${nome.replaceAll('_', ' ')}.pdf`);
      writeFileSync(caminhoPdf, '');
      textosDoPdf.set(caminhoPdf, [pdf]);
    }
  }
  return { raiz, pdfs, normas, extrair: (caminho) => textosDoPdf.get(caminho) };
}

const ESPEC = [
  { familia: 'CPCs', nome: 'CPC_01', md: '## Objetivo\n\nTexto igual ao do PDF.', pdf: 'Objetivo\nTexto igual ao do PDF.' },
  { familia: 'CPCs', nome: 'CPC_02', md: 'O texto diz pode pagar.', pdf: 'O texto diz deve pagar.' },
  { familia: 'ICPCs', nome: 'ICPC_01', md: 'Sem PDF para esta.' },
];

test('a convenção de nome acha o PDF da norma e responde null quando não há', () => {
  const m = montar(ESPEC);
  assert.equal(localizarPdf(join(m.normas, 'CPCs', 'CPC_01.md'), m.pdfs), join(m.pdfs, 'CPCs', 'CPC 01.pdf'));
  assert.equal(localizarPdf(join(m.normas, 'ICPCs', 'ICPC_01.md'), m.pdfs), null);
});

test('norma com fonte e fiel é "verificada"; com divergência é "com-divergencia"; sem PDF é "sem-fonte"', () => {
  const m = montar(ESPEC);
  const lote = verificarLote(listarNormas(m.normas), { pdfDir: m.pdfs, extrair: m.extrair });
  const status = Object.fromEntries(lote.itens.map((i) => [i.nome, i.status]));
  assert.deepEqual(status, { 'CPC 01': 'verificada', 'CPC 02': 'com-divergencia', 'ICPC 01': 'sem-fonte' });
  assert.equal(lote.itens.find((i) => i.nome === 'CPC 02').resultado.semExplicacao[0].classe, 'troca');
});

test('o resumo por família conta verificadas, com divergência e sem fonte (família mista)', () => {
  const m = montar(ESPEC);
  const lote = verificarLote(listarNormas(m.normas), { pdfDir: m.pdfs, extrair: m.extrair });
  const porNome = Object.fromEntries(lote.porFamilia.map((f) => [f.familia, f]));
  assert.deepEqual(
    { total: porNome.CPCs.total, ok: porNome.CPCs.verificadas, div: porNome.CPCs.comDivergencia, sem: porNome.CPCs.semFonte },
    { total: 2, ok: 1, div: 1, sem: 0 },
  );
  assert.deepEqual({ total: porNome.ICPCs.total, sem: porNome.ICPCs.semFonte }, { total: 1, sem: 1 });
  const texto = formatarResumo(lote);
  assert.match(texto, /CPCs\s+2\s+1\s+1\s+0/);
  assert.match(texto, /ICPCs\s+1\s+0\s+0\s+1/);
  assert.match(texto, /TOTAL\s+3\s+1\s+1\s+1/);
});

test('código de saída: divergência sem explicação reprova; sem fonte, sozinha, não reprova', () => {
  const m = montar(ESPEC);
  const completo = verificarLote(listarNormas(m.normas), { pdfDir: m.pdfs, extrair: m.extrair });
  assert.equal(codigoDeSaida(completo), 1);

  const limpo = verificarLote(
    listarNormas(m.normas).filter((a) => !a.endsWith('CPC_02.md')),
    { pdfDir: m.pdfs, extrair: m.extrair },
  );
  assert.equal(codigoDeSaida(limpo), 0);
});

test('erro ao extrair o PDF de uma norma não derruba o lote: vira "erro" e reprova', () => {
  const m = montar(ESPEC);
  const lote = verificarLote(listarNormas(m.normas), {
    pdfDir: m.pdfs,
    extrair: (caminho) => {
      if (caminho.includes('CPC 01')) throw new Error('PDF corrompido');
      return m.extrair(caminho);
    },
  });
  const erro = lote.itens.find((i) => i.nome === 'CPC 01');
  assert.equal(erro.status, 'erro');
  assert.match(erro.erro, /PDF corrompido/);
  assert.equal(lote.itens.length, 3);
  assert.equal(codigoDeSaida(lote), 1);
});

test('listarNormas aceita um arquivo, uma pasta de família e a pasta inteira', () => {
  const m = montar(ESPEC);
  assert.equal(listarNormas(join(m.normas, 'CPCs', 'CPC_01.md')).length, 1);
  assert.equal(listarNormas(join(m.normas, 'CPCs')).length, 2);
  assert.equal(listarNormas(m.normas).length, 3);
  assert.throws(() => listarNormas(join(m.normas, 'NaoExiste')), /Não encontrei/);
});

test('o andamento é informado norma a norma e cada linha diz o estado', () => {
  const m = montar(ESPEC);
  const linhas = [];
  verificarLote(listarNormas(m.normas), { pdfDir: m.pdfs, extrair: m.extrair, aoTerminar: (i) => linhas.push(formatarItem(i)) });
  assert.equal(linhas.length, 3);
  assert.match(linhas[0], /✔\s+CPC 01/);
  assert.match(linhas[1], /✖\s+CPC 02.*1 divergência/);
  assert.match(linhas[2], /–\s+ICPC 01.*sem fonte/);
});

// ---------- linha de comando (sem poppler: só cenários que não abrem PDF) ----------

test('CLI: uma família inteira sem PDFs sai com 0 e mostra "sem fonte" e o resumo', () => {
  const m = montar([{ familia: 'ICPCs', nome: 'ICPC_01', md: 'texto' }]);
  const r = spawnSync('node', [CLI, join(m.normas, 'ICPCs'), '--pdfs', m.pdfs], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /ICPC 01.*sem fonte/);
  assert.match(r.stdout, /Resumo por família/);
});

test('CLI: uso incorreto e caminho inexistente saem com 2', () => {
  assert.equal(spawnSync('node', [CLI], { encoding: 'utf8' }).status, 2);
  assert.equal(spawnSync('node', [CLI, '/caminho/que/nao/existe'], { encoding: 'utf8' }).status, 2);
});
