// Port de PDF: as páginas (palavras com caixa em pixels + imagem em cinza). A detecção de tachado trabalha sobre
// elas; aqui as páginas são montadas à mão (adapter de teste), sem PDF e sem poppler.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { abrirPdf } from './poppler.mjs';
import { palavrasDasPaginas, tachadosDasPaginas } from './tachados.mjs';

/** Imagem branca com retângulos escuros: [x0, y0, x1, y1]. */
function imagem(largura, altura, escuros = []) {
  const px = new Uint8Array(largura * altura).fill(255);
  for (const [x0, y0, x1, y1] of escuros) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) px[y * largura + x] = 0;
  return { largura, altura, px };
}
const palavra = (texto, x0, x1, y0 = 10, y1 = 30) => ({ texto, x0, x1, y0, y1 });

// página 1: "texto antigo revogado" com traço no meio das duas últimas palavras; "texto novo" limpo
// página 2: "Objetivo" com borda de tabela abaixo (não é tachado)
let pedidas = 0;
const pagina = (numero, linhas, escuros) => ({
  numero,
  linhas,
  imagem: () => {
    pedidas++;
    return imagem(300, 100, escuros);
  },
});
const PAGINAS = [
  pagina(1, [[palavra('texto', 10, 50), palavra('antigo', 60, 110), palavra('revogado', 120, 190)], [palavra('texto', 10, 50, 50, 70), palavra('novo', 60, 100, 50, 70)]], [[60, 19, 190, 20]]),
  pagina(2, [[palavra('Objetivo', 10, 80)]], [[0, 34, 299, 34]]),
];

test('tachadosDasPaginas: linhas com palavras tachadas, por página, marcadas com ~palavra~', () => {
  assert.deepEqual(tachadosDasPaginas(PAGINAS), [{ pagina: 1, linha: 'texto ~antigo~ ~revogado~', tachadas: 2, total: 3 }]);
});

test('palavrasDasPaginas: palavras pela regra única, com página e marca de tachada', () => {
  const p = palavrasDasPaginas(PAGINAS);
  assert.deepEqual(p.map((x) => `${x.pagina}:${x.w}${x.tachada ? '~' : ''}`), ['1:texto', '1:antigo~', '1:revogado~', '1:texto', '1:novo', '2:objetivo']);
});

test('a imagem só é pedida para página que tem palavra', () => {
  pedidas = 0;
  tachadosDasPaginas([pagina(1, [], []), ...PAGINAS]);
  assert.equal(pedidas, 2);
});

test('abrirPdf: sem o poppler, mensagem clara', () => {
  assert.throws(() => abrirPdf('/nao/existe.pdf', { comandos: { texto: 'pdftotext-que-nao-existe' } }), /poppler não está instalado/);
});

test('adapter real (poppler): PDF mínimo com risco sobre parte do texto; caixas em pixels batem com a imagem', async (t) => {
  const { execFileSync } = await import('node:child_process');
  const { writeFileSync } = await import('node:fs');
  const { join } = await import('node:path');
  try {
    execFileSync('pdftotext', ['-v'], { stdio: 'ignore' });
  } catch {
    t.skip('sem poppler');
    return;
  }
  const { pdfMinimo, repoFalso } = await import('./repo-falso.mjs');
  const { acharPalavrasDoPdf } = await import('./tachados.mjs');
  const { raiz } = repoFalso('pdf-');
  const pdf = join(raiz, 'riscado.pdf');
  // "Texto antigo revogado": o risco cobre de "antigo" até o fim
  writeFileSync(pdf, pdfMinimo('Texto antigo revogado', { traco: [50, 140] }));
  const p = acharPalavrasDoPdf(pdf);
  assert.deepEqual(p.map((x) => `${x.w}${x.tachada ? '~' : ''}`), ['texto', 'antigo~', 'revogado~']);
  assert.ok(abrirPdf(pdf)[0].imagem().largura > 300, 'imagem a 100 dpi: mais pixels que pontos');
});

test('adapter real: várias páginas, numeradas a partir de "de", com a imagem da própria página', async (t) => {
  const { execFileSync } = await import('node:child_process');
  const { writeFileSync } = await import('node:fs');
  const { join } = await import('node:path');
  try {
    execFileSync('pdftotext', ['-v'], { stdio: 'ignore' });
  } catch {
    t.skip('sem poppler');
    return;
  }
  const { pdfPaginas, repoFalso } = await import('./repo-falso.mjs');
  const { acharPalavrasDoPdf, acharTachados } = await import('./tachados.mjs');
  const pdf = join(repoFalso('pdf2-').raiz, 'duas.pdf');
  writeFileSync(pdf, pdfPaginas([{ texto: 'Texto limpo da norma' }, { texto: 'Texto antigo revogado', traco: [50, 140] }]));
  assert.deepEqual(acharPalavrasDoPdf(pdf).map((x) => `${x.pagina}:${x.w}${x.tachada ? '~' : ''}`), ['1:texto', '1:limpo', '1:da', '1:norma', '2:texto', '2:antigo~', '2:revogado~']);
  assert.deepEqual(acharTachados(pdf, { de: 2, ate: 2 }).map((a) => [a.pagina, a.linha]), [[2, 'Texto ~antigo~ ~revogado~']]);
});

test('extrairPaginas: só as páginas pedidas (o cabeçalho usa só a primeira)', async (t) => {
  const { execFileSync } = await import('node:child_process');
  const { writeFileSync } = await import('node:fs');
  const { join } = await import('node:path');
  try {
    execFileSync('pdftotext', ['-v'], { stdio: 'ignore' });
  } catch {
    t.skip('sem poppler');
    return;
  }
  const { extrairPaginas } = await import('./poppler.mjs');
  const { pdfPaginas, repoFalso } = await import('./repo-falso.mjs');
  const pdf = join(repoFalso('pdf3-').raiz, 'duas.pdf');
  writeFileSync(pdf, pdfPaginas([{ texto: 'Primeira pagina' }, { texto: 'Segunda pagina' }]));
  assert.deepEqual(extrairPaginas(pdf).map((p) => p.trim()), ['Primeira pagina', 'Segunda pagina']);
  assert.deepEqual(extrairPaginas(pdf, { de: 1, ate: 1 }).map((p) => p.trim()), ['Primeira pagina']);
  assert.deepEqual(extrairPaginas(pdf, { de: 2, ate: 2 }).map((p) => p.trim()), ['Segunda pagina']);
});
