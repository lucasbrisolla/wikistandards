// Fonte da norma: PDF, família e caminho no site resolvidos num lugar só, com uma precedência de opções.
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { fonteDaNorma, pastaDePdfs, PDF_DIR_PADRAO } from './fonte.mjs';
import { repoFalso } from './repo-falso.mjs';

function cenario() {
  const { raiz, site, pdfs } = repoFalso('fonte-');
  const md = join(site, 'normas', 'CPCs', 'CPC_02.md');
  writeFileSync(md, '# x\n');
  writeFileSync(join(pdfs, 'CPCs', 'CPC 02.pdf'), 'pdf');
  const outra = join(raiz, 'outra');
  mkdirSync(join(outra, 'CPCs'), { recursive: true });
  writeFileSync(join(outra, 'CPCs', 'CPC_02.pdf'), 'pdf');
  return { site, pdfs, outra, md };
}

test('pasta de PDFs: --pdfs, depois PDF_DIR, depois a padrão', () => {
  assert.equal(pastaDePdfs({ argv: ['--pdfs', '/a'], env: { PDF_DIR: '/b' } }), '/a');
  assert.equal(pastaDePdfs({ argv: [], env: { PDF_DIR: '/b' } }), '/b');
  assert.equal(pastaDePdfs({ argv: [], env: {} }), PDF_DIR_PADRAO);
});

test('fonteDaNorma: caminho no site, família e PDF pela pasta (nome com espaço ou igual ao do Markdown)', () => {
  const c = cenario();
  const f = fonteDaNorma(c.md, { argv: ['--pdfs', c.pdfs], env: {}, raiz: c.site });
  assert.equal(f.norma, 'normas/CPCs/CPC_02.md');
  assert.equal(f.familia, 'CPCs');
  assert.equal(f.pdf, join(c.pdfs, 'CPCs', 'CPC 02.pdf'));
  assert.equal(f.arquivoDoPdf, 'CPCs/CPC 02.pdf');
  assert.equal(fonteDaNorma(c.md, { argv: [], env: { PDF_DIR: c.outra }, raiz: c.site }).arquivoDoPdf, 'CPCs/CPC_02.pdf');
});

test('fonteDaNorma: --pdf vence a pasta; PDF fora da pasta fica com o nome do arquivo', () => {
  const c = cenario();
  const avulso = join(c.outra, 'CPCs', 'CPC_02.pdf');
  const f = fonteDaNorma(c.md, { argv: ['--pdf', avulso, '--pdfs', c.pdfs], env: {}, raiz: c.site });
  assert.equal(f.pdf, avulso);
  assert.equal(f.arquivoDoPdf, 'CPC_02.pdf');
});

test('fonteDaNorma: sem PDF, pdf é null (norma "sem fonte")', () => {
  const c = cenario();
  const sem = join(c.site, 'normas', 'CPCs', 'CPC_99.md');
  writeFileSync(sem, '# y\n');
  const f = fonteDaNorma(sem, { argv: ['--pdfs', c.pdfs], env: {}, raiz: c.site });
  assert.equal(f.pdf, null);
  assert.equal(f.arquivoDoPdf, null);
  assert.equal(f.norma, 'normas/CPCs/CPC_99.md');
});

test('fonteDaNorma: --pdf para arquivo que não existe é tratado como sem PDF', () => {
  const c = cenario();
  const f = fonteDaNorma(c.md, { argv: ['--pdf', join(c.outra, 'nao-existe.pdf')], env: {}, raiz: c.site });
  assert.equal(f.pdf, null);
  assert.equal(f.arquivoDoPdf, null);
});
