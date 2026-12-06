// Detector de tachado (imagem) e conferência contra os <del> do Markdown.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { conferir, palavrasDoMarkdown, tacharLinha } from './conferir-tachados.mjs';
import { formatar } from './marcas-revisao.mjs';
import { estaSublinhada, estaTachada, lerBbox, lerPgm } from './tachados.mjs';

// imagem 40x20 branca; desenha letras (colunas soltas) e, se pedido, um traço horizontal
function imagem({ traco = null, sublinhado = false } = {}) {
  const largura = 40, altura = 20;
  const px = new Uint8Array(largura * altura).fill(255);
  for (let x = 2; x < 38; x += 3) for (let y = 4; y < 16; y++) px[y * largura + x] = 0; // "letras"
  if (traco !== null) for (let x = 0; x < largura; x++) px[traco * largura + x] = 0;
  if (sublinhado) for (let x = 0; x < largura; x++) px[17 * largura + x] = 0;
  return { largura, altura, px };
}
const caixa = { x0: 0, x1: 39, y0: 2, y1: 18 };

test('traço no meio da palavra é tachado; letras sozinhas e sublinhado não', () => {
  assert.equal(estaTachada(imagem({ traco: 10 }), caixa), true);
  assert.equal(estaTachada(imagem(), caixa), false);
  assert.equal(estaTachada(imagem({ sublinhado: true }), caixa), false);
  assert.equal(estaTachada(imagem({ traco: 3 }), caixa), false, 'traço no topo da caixa não é tachado');
});

test('traço logo abaixo das letras é sublinhado; tachado e letras sozinhas não', () => {
  assert.equal(estaSublinhada(imagem({ sublinhado: true }), caixa), true);
  assert.equal(estaSublinhada(imagem(), caixa), false);
  assert.equal(estaSublinhada(imagem({ traco: 10 }), caixa), false);
});

test('traço que passa longe das palavras é borda de tabela; o que liga duas palavras é sublinhado', () => {
  const borda = imagem({ sublinhado: true }); // o traço vai de 0 a 39
  const palavra = { x0: 14, x1: 25, y0: 2, y1: 16 };
  assert.equal(estaSublinhada(borda, palavra, [palavra], { tolerancia: 2 }), false);
  const numero = { x0: 0, x1: 4, y0: 2, y1: 16 }, texto = { x0: 14, x1: 39, y0: 2, y1: 16 };
  assert.equal(estaSublinhada(borda, texto, [numero, texto], { tolerancia: 2 }), true, 'item 64 + texto, sublinhados juntos');
});

test('palavras vizinhas com a mesma marca saem juntas', () => {
  const l = ['o', 'ativo', 'passivo', 'financeiro', 'de', 'arrendamento'].map((texto) => ({ texto }));
  assert.equal(formatar(l, [null, 'tachada', 'sublinhada', null, 'sublinhada', 'sublinhada']), 'o [-ativo-] {+passivo+} financeiro {+de arrendamento+}');
});

test('lê PGM binário e o bbox do pdftotext', () => {
  const pgm = lerPgm(Buffer.concat([Buffer.from('P5\n# c\n3 2\n255\n'), Buffer.from([0, 128, 255, 1, 2, 3])]));
  assert.deepEqual([pgm.largura, pgm.altura, [...pgm.px]], [3, 2, [0, 128, 255, 1, 2, 3]]);
  const bbox = lerBbox('<page width="1"><flow><block><line xMin="1"><word xMin="1" yMin="2" xMax="3" yMax="4">a&amp;b</word></line></block></flow></page>');
  assert.deepEqual(bbox, [[[{ x0: 1, y0: 2, x1: 3, y1: 4, texto: 'a&b' }]]]);
});

const pdf = (texto, tachadas) => texto.split(' ').map((w, i) => ({ w, pagina: 1, tachada: tachadas.includes(i) }));

test('linha inteira tachada no PDF e sem <del>: falta-del; com <del>: confere', () => {
  const p = pdf('objetivo texto antigo revogado texto novo vigente', [1, 2, 3]);
  const sem = conferir(p, palavrasDoMarkdown('objetivo\n\ntexto antigo revogado\n\ntexto novo vigente'));
  assert.deepEqual(sem.map((a) => [a.linha, a.tipo]), [[2, 'falta-del']]);
  assert.deepEqual(conferir(p, palavrasDoMarkdown('objetivo\n\n<del>texto antigo revogado</del>\n\ntexto novo vigente')), []);
});

test('<del> em texto que o PDF não tacha: del-a-mais; parte certa, parte não: misto', () => {
  const p = pdf('objetivo texto antigo revogado texto novo vigente', [2, 3]);
  const a = conferir(p, palavrasDoMarkdown('objetivo\n\n<del>texto antigo revogado</del>\n\n<del>texto novo vigente</del>'));
  assert.deepEqual(a.map((x) => [x.linha, x.tipo]), [[2, 'misto'], [4, 'del-a-mais']]);
});

test('palavra curta ("a", "e") não conta: o detector não a enxerga', () => {
  const p = pdf('item antigo e revogado', [0, 1, 3]);
  assert.deepEqual(conferir(p, palavrasDoMarkdown('<del>item antigo e revogado</del>')), []);
});

test('tachar a linha deixa fora o marcador de título e de lista; item numerado vai todo para dentro', () => {
  assert.equal(tacharLinha('- (b) texto antigo;'), '- <del>(b) texto antigo;</del>');
  assert.equal(tacharLinha('## Título antigo'), '## <del>Título antigo</del>');
  assert.equal(tacharLinha('44. Os itens 45 a 47'), '<del>44. Os itens 45 a 47</del>');
  assert.equal(tacharLinha('Parágrafo antigo.'), '<del>Parágrafo antigo.</del>');
});

test('linha toda tachada com <del> só em parte: misto (o --gravar não tacha de novo)', () => {
  const p = pdf('objetivo texto antigo revogado fim', [1, 2, 3]);
  const a = conferir(p, palavrasDoMarkdown('objetivo\n\n<del>texto antigo</del> revogado\n\nfim'));
  assert.deepEqual(a.map((x) => [x.linha, x.tipo]), [[2, 'misto']]);
});

test('o casamento vale também antes de uma diferença de palavras', () => {
  const p = pdf('texto antigo revogado sobrando fim', [0, 1, 2]);
  const a = conferir(p, palavrasDoMarkdown('texto antigo revogado\n\nfim'));
  assert.deepEqual(a.map((x) => [x.linha, x.tipo]), [[0, 'falta-del']]);
});

// ---------- --gravar: tacha as linhas e registra a contagem pela operação do estado editorial ----------

test('tacharERegistrar põe <del>, grava a norma e registra o total de <del> no controle', async () => {
  const { mkdirSync, mkdtempSync, readFileSync, writeFileSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const { estadoEditorial } = await import('./repo.mjs');
  const { tacharERegistrar } = await import('./conferir-tachados.mjs');
  const raiz = mkdtempSync(join(tmpdir(), 'tachados-'));
  mkdirSync(join(raiz, 'normas', 'CPCs'), { recursive: true });
  mkdirSync(join(raiz, 'controle'));
  const NORMA = 'normas/CPCs/CPC_99.md';
  writeFileSync(join(raiz, NORMA), 'objetivo\n\n<del>já revogado antes</del>\n\ntexto antigo revogado\n\ntexto novo vigente');
  writeFileSync(join(raiz, 'controle', 'revisoes.json'), JSON.stringify({ revisados: [NORMA], tachados: { [NORMA]: 1 } }));
  const estado = estadoEditorial(raiz);
  const p = pdf('objetivo já revogado antes texto antigo revogado texto novo vigente', [1, 2, 3, 4, 5, 6]);

  const r = tacharERegistrar({ arquivo: join(raiz, NORMA), norma: NORMA, pdfPalavras: p, estado });
  assert.equal(r.tachadas, 1);
  assert.equal(r.total, 2);
  assert.match(readFileSync(join(raiz, NORMA), 'utf8'), /<del>texto antigo revogado<\/del>/);
  assert.equal(estado.ler().tachados[NORMA], 2);
});

test('tacharERegistrar sem linha a tachar não muda a norma, mas deixa a contagem do controle igual ao arquivo', async () => {
  const { mkdirSync, mkdtempSync, readFileSync, writeFileSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const { estadoEditorial } = await import('./repo.mjs');
  const { tacharERegistrar } = await import('./conferir-tachados.mjs');
  const raiz = mkdtempSync(join(tmpdir(), 'tachados-'));
  mkdirSync(join(raiz, 'normas', 'CPCs'), { recursive: true });
  mkdirSync(join(raiz, 'controle'));
  const NORMA = 'normas/CPCs/CPC_99.md';
  const md = 'objetivo\n\n<del>texto antigo revogado</del>\n\ntexto novo vigente';
  writeFileSync(join(raiz, NORMA), md);
  writeFileSync(join(raiz, 'controle', 'revisoes.json'), '{}');
  const estado = estadoEditorial(raiz);
  const r = tacharERegistrar({ arquivo: join(raiz, NORMA), norma: NORMA, pdfPalavras: pdf('objetivo texto antigo revogado texto novo vigente', [1, 2, 3]), estado });
  assert.equal(r.tachadas, 0);
  assert.equal(readFileSync(join(raiz, NORMA), 'utf8'), md);
  assert.equal(estado.ler().tachados[NORMA], 1);
});
