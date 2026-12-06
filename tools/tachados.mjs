#!/usr/bin/env node
// Acha o texto tachado de um PDF: palavra com uma faixa escura contínua atravessando o meio da caixa dela.
// As páginas vêm do port de PDF (poppler.mjs: caixa de cada palavra e imagem em cinza); aqui só há detecção.
//
// Uso:  node tachados.mjs <norma.md | arquivo.pdf> [--paginas 2-10]
// Saída: cada linha do PDF com palavras tachadas, por página. Somente leitura.

import { existsSync } from 'node:fs';
import { localizarPdf } from './fonte.mjs';
import { abrirPdf, lerBbox, lerPgm } from './poppler.mjs';
import { palavrasDe } from './repo.mjs';

// lerBbox e lerPgm moram no adapter do poppler; ficam reexportados aqui para quem já os importava
export { lerBbox, lerPgm };

/**
 * A palavra está tachada se alguma linha de pixels no meio da caixa (entre 35% e 75% da altura) é escura
 * em pelo menos `cobertura` da largura. Letras sozinhas não fecham uma linha inteira; o traço do tachado sim.
 */
export function estaTachada(img, caixa, { escuro = 110, cobertura = 0.92 } = {}) {
  const x0 = Math.max(0, Math.round(caixa.x0)), x1 = Math.min(img.largura - 1, Math.round(caixa.x1));
  const larg = x1 - x0 + 1;
  if (larg < 4) return false;
  const y0 = Math.round(caixa.y0 + (caixa.y1 - caixa.y0) * 0.35), y1 = Math.round(caixa.y0 + (caixa.y1 - caixa.y0) * 0.75);
  for (let y = y0; y <= y1; y++) {
    let n = 0;
    for (let x = x0; x <= x1; x++) if (img.px[y * img.largura + x] < escuro) n++;
    if (n / larg >= cobertura) return true;
  }
  return false;
}

/** Fração de pixels escuros na linha de pixels `y`, entre x0 e x1. */
function escuroNaLinha(img, y, x0, x1, escuro) {
  x0 = Math.max(0, Math.round(x0));
  x1 = Math.min(img.largura - 1, Math.round(x1));
  if (x1 < x0 || y < 0 || y >= img.altura) return 0;
  let n = 0;
  for (let x = x0; x <= x1; x++) if (img.px[y * img.largura + x] < escuro) n++;
  return n / (x1 - x0 + 1);
}

/**
 * A palavra está sublinhada se alguma linha de pixels logo abaixo das letras (de 78% da altura da caixa até
 * 20% abaixo dela) é escura em pelo menos `cobertura` da largura, e o traço começa e termina junto de alguma
 * palavra da mesma altura (`vizinhas`: caixas das palavras da página). Borda de tabela vai até a margem da
 * tabela, longe das palavras, e não conta. O sublinhado pode atravessar o vão entre o número do item e o texto.
 */
export function estaSublinhada(img, caixa, vizinhas = [caixa], { escuro = 110, cobertura = 0.92, tolerancia = 6, vao = 2 } = {}) {
  if (caixa.x1 - caixa.x0 < 3) return false;
  const h = caixa.y1 - caixa.y0;
  const y0 = Math.round(caixa.y0 + h * 0.78), y1 = Math.round(caixa.y1 + h * 0.2);
  const daFaixa = vizinhas.filter((v) => v.y1 > caixa.y0 + h * 0.3 && v.y0 < caixa.y1 - h * 0.3);
  const perto = (x, lado) => daFaixa.some((v) => x >= v.x0 - tolerancia && x <= v.x1 + tolerancia && (lado === 'ini' ? x <= v.x0 + tolerancia || x > v.x0 : x >= v.x1 - tolerancia || x < v.x1));
  const escuroEm = (x, y) => x >= 0 && x < img.largura && img.px[y * img.largura + x] < escuro;
  for (let y = y0; y <= Math.min(y1, img.altura - 1); y++) {
    if (escuroNaLinha(img, y, caixa.x0, caixa.x1, escuro) < cobertura) continue;
    // extensão do traço: anda para os lados enquanto há pixel escuro (tolerando falhas de `vao` pixels)
    let ini = Math.round(caixa.x0), fim = Math.round(caixa.x1);
    for (let falha = 0; ini > 0 && falha <= vao; ini--) falha = escuroEm(ini - 1, y) ? 0 : falha + 1;
    for (let falha = 0; fim < img.largura - 1 && falha <= vao; fim++) falha = escuroEm(fim + 1, y) ? 0 : falha + 1;
    if (perto(ini + vao, 'ini') && perto(fim - vao, 'fim')) return true;
  }
  return false;
}

const caixaDe = (w) => ({ x0: w.x0, x1: w.x1, y0: w.y0, y1: w.y1 });

/**
 * Linhas com palavras tachadas, por página: [{ pagina, linha, tachadas, total }]. `paginas` vem do port de PDF
 * (abrirPdf, ou páginas montadas nos testes): { numero, linhas: [[{ texto, x0, y0, x1, y1 }]] em pixels, imagem() }.
 */
export function tachadosDasPaginas(paginas) {
  const achados = [];
  for (const { numero, linhas, imagem } of paginas) {
    if (!linhas.some((l) => l.length)) continue;
    const img = imagem();
    for (const l of linhas) {
      const marcas = l.map((w) => estaTachada(img, caixaDe(w)));
      const n = marcas.filter(Boolean).length;
      if (n) achados.push({ pagina: numero, linha: l.map((w, i) => (marcas[i] ? `~${w.texto}~` : w.texto)).join(' '), tachadas: n, total: l.length });
    }
  }
  return achados;
}

/** Palavras na ordem de leitura, pela regra única de palavras, cada uma com página e marca de tachada. */
export function palavrasDasPaginas(paginas) {
  const saida = [];
  for (const { numero, linhas, imagem } of paginas) {
    if (!linhas.length) continue;
    const img = imagem();
    for (const l of linhas)
      for (const w of l) {
        const tachada = estaTachada(img, caixaDe(w));
        for (const p of palavrasDe(w.texto)) saida.push({ w: p, pagina: numero, tachada });
      }
  }
  return saida;
}

/** Linhas com palavras tachadas do PDF (páginas `de` a `ate`). */
export const acharTachados = (pdf, { de = 1, ate } = {}) => tachadosDasPaginas(abrirPdf(pdf, { de, ate }));

/** Palavras do PDF com página e marca de tachada. */
export const acharPalavrasDoPdf = (pdf) => palavrasDasPaginas(abrirPdf(pdf));

if (import.meta.url === `file://${process.argv[1]}`) {
  const argv = process.argv.slice(2);
  const alvo = argv.find((a, i) => !a.startsWith('--') && argv[i - 1] !== '--paginas');
  const pdf = alvo?.endsWith('.pdf') ? alvo : alvo && localizarPdf(alvo);
  if (!pdf || !existsSync(pdf)) {
    console.error('Uso: node tachados.mjs <norma.md | arquivo.pdf> [--paginas 2-10]');
    process.exit(2);
  }
  const faixa = argv.includes('--paginas') ? argv[argv.indexOf('--paginas') + 1].split('-').map(Number) : [];
  const achados = acharTachados(pdf, { de: faixa[0] ?? 1, ate: faixa[1] ?? faixa[0] });
  for (const a of achados) console.log(`p.${a.pagina}  ${a.tachadas}/${a.total}  ${a.linha}`);
  console.log(`\n${achados.length} linha(s) com texto tachado (~palavra~ = tachada).`);
}
