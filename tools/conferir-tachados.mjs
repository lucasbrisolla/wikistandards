#!/usr/bin/env node
// Confere o texto tachado do PDF contra os <del> do Markdown, linha a linha do Markdown.
// Liga cada palavra do Markdown à do PDF pelo mesmo diff do verificador; a palavra do PDF diz se é tachada.
//
// Uso:  node conferir-tachados.mjs <norma.md> [--gravar]
//   --gravar  põe <del> nas linhas inteiras que o PDF tacha (parágrafo, item, alínea, título) e registra o total
//             de <del> em "tachados" no controle (estado editorial); o resto só é listado.
// Código de saída: 0 = confere; 1 = há linha a corrigir ou a conferir à vista.

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { colarSobrescritos } from './fidelidade.mjs';
import { fonteDaNorma } from './fonte.mjs';
import { compararPalavras, ESTADO, palavrasDe } from './repo.mjs';
import { acharPalavrasDoPdf } from './tachados.mjs';

/** Palavra curta demais para o detector (o traço de "a", "e", "o" não fecha a largura): não conta para nada. */
const neutra = (w) => w.length <= 2;

/** Palavras de cada linha do Markdown com a marca de <del>. Cada palavra: { linha, del }. */
export function palavrasDoMarkdown(md) {
  const saida = [];
  let dentro = false;
  md.split('\n').forEach((linha, n) => {
    for (const parte of colarSobrescritos(linha).split(/(<\/?del>)/)) {
      if (parte === '<del>') dentro = true;
      else if (parte === '</del>') dentro = false;
      else for (const w of palavrasDe(parte)) saida.push({ w, linha: n, del: dentro });
    }
  });
  return saida;
}

/** Para cada posição de B, a posição casada em A (ou -1), a partir das diferenças do compararPalavras. */
export function alinhar(a, b) {
  const r = compararPalavras(a.join(' '), b.join(' '), { maxD: 20000 });
  if (r.truncado) throw new Error('textos diferentes demais para alinhar');
  const mapa = new Array(b.length).fill(-1);
  let ia = 0;
  let ib = 0;
  for (const d of r.diferencas) {
    while (ia < d.posicaoAntes && ib < d.posicaoDepois) mapa[ib++] = ia++;
    ia = d.posicaoAntes + d.antes.length;
    ib = d.posicaoDepois + d.depois.length;
  }
  while (ia < a.length && ib < b.length) mapa[ib++] = ia++;
  return mapa;
}

/**
 * Linhas do Markdown com palavra em desacordo (tachada no PDF sem <del>, ou <del> sem tachado no PDF),
 * contando só as palavras casadas com o PDF e não curtas:
 *   falta-del   a linha inteira é tachada no PDF e não tem <del>
 *   del-a-mais  o <del> da linha cobre palavras que o PDF não tacha, e nenhuma é tachada
 *   misto       o resto (conferir à vista)
 */
export function conferir(pdfPalavras, mdPalavras) {
  const mapa = alinhar(pdfPalavras.map((p) => p.w), mdPalavras.map((p) => p.w));
  const porLinha = new Map();
  mdPalavras.forEach((p, i) => {
    if (mapa[i] < 0 || neutra(p.w)) return;
    const l = porLinha.get(p.linha) ?? { tachadas: 0, total: 0, del: 0, semDel: 0, aMais: 0, pagina: pdfPalavras[mapa[i]].pagina };
    const tachada = pdfPalavras[mapa[i]].tachada;
    l.total++;
    if (tachada) l.tachadas++;
    if (p.del) l.del++;
    if (tachada && !p.del) l.semDel++; // tachada no PDF, sem <del>
    if (!tachada && p.del) l.aMais++; // <del> no Markdown, normal no PDF
    porLinha.set(p.linha, l);
  });
  const achados = [];
  for (const [linha, l] of porLinha) {
    if (!l.semDel && !l.aMais) continue;
    const tipo = l.semDel === l.total && !l.del ? 'falta-del' : l.aMais === l.del && !l.tachadas ? 'del-a-mais' : 'misto';
    achados.push({ linha, tipo, ...l });
  }
  return achados.sort((x, y) => x.linha - y.linha);
}

/** Põe <del> na linha inteira, deixando fora o marcador de título ou de lista. */
export function tacharLinha(linha) {
  const m = linha.match(/^(#{1,6} |\s*- |\s*\d+\. )?(.*)$/);
  const [, marcador = '', resto] = m;
  // item numerado ("44. texto") fica todo dentro do <del>: o número é do item revogado
  if (/^\s*\d+\. $/.test(marcador)) return `<del>${linha.trim()}</del>`;
  return `${marcador}<del>${resto}</del>`;
}

const ehTabela = (linha) => linha.startsWith('|') || /<t[dh]\b/.test(linha);

/**
 * --gravar: tacha as linhas inteiras que o PDF risca e o Markdown não (fora de tabela, que é à mão), grava a
 * norma e registra no controle o total de <del> do arquivo, pela operação do estado editorial.
 * Devolve { achados, tachadas, total }.
 */
export function tacharERegistrar({ arquivo, norma, pdfPalavras, estado }) {
  const md = readFileSync(arquivo, 'utf8');
  const achados = conferir(pdfPalavras, palavrasDoMarkdown(md));
  const linhas = md.split('\n');
  const aGravar = achados.filter((a) => a.tipo === 'falta-del' && a.del === 0 && !ehTabela(linhas[a.linha]));
  for (const a of aGravar) linhas[a.linha] = tacharLinha(linhas[a.linha]);
  const texto = linhas.join('\n');
  if (aGravar.length) writeFileSync(arquivo, texto);
  const total = (texto.match(/<del>/g) ?? []).length;
  estado.registrarTachados(norma, total);
  return { achados, tachadas: aGravar.length, total };
}

function main(argv) {
  const alvo = argv.find((a, i) => !a.startsWith('--') && !['--pdf', '--pdfs'].includes(argv[i - 1]));
  const { pdf, norma } = alvo && existsSync(alvo) ? fonteDaNorma(alvo, { argv }) : {};
  if (!alvo || !existsSync(alvo) || !pdf) {
    console.error('Uso: node conferir-tachados.mjs <norma.md> [--gravar]  (precisa do PDF)');
    return 2;
  }
  const md = readFileSync(alvo, 'utf8');
  const pdfPalavras = acharPalavrasDoPdf(pdf);
  const achados = conferir(pdfPalavras, palavrasDoMarkdown(md));
  const linhas = md.split('\n');
  const tabela = (n) => ehTabela(linhas[n]);
  for (const a of achados) {
    const nota = a.tipo === 'falta-del' && tabela(a.linha) ? ' (tabela: à mão)' : '';
    console.log(`${a.tipo.padEnd(10)} linha ${String(a.linha + 1).padStart(4)} p.${a.pagina}  ${a.semDel ? `${a.semDel} sem <del>` : ''}${a.aMais ? ` ${a.aMais} com <del> a mais` : ''}${nota}  ${linhas[a.linha].slice(0, 90)}`);
  }
  const aGravar = achados.filter((a) => a.tipo === 'falta-del' && a.del === 0 && !tabela(a.linha));
  if (argv.includes('--gravar')) {
    const r = tacharERegistrar({ arquivo: alvo, norma, pdfPalavras, estado: ESTADO });
    const resto = r.achados.length - r.tachadas;
    console.log(`\n${r.tachadas} linha(s) tachada(s); ${r.total} <del> registrado(s) em "tachados" no controle.${resto ? ` ${resto} linha(s) a ver à mão.` : ''}`);
    return resto ? 1 : 0;
  }
  if (!achados.length) {
    console.log('Tachados conferem com o PDF.');
    return 0;
  }
  console.log(`\n${achados.length} linha(s) a ver; ${aGravar.length} se resolve(m) com --gravar.`);
  return 1;
}

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = main(process.argv.slice(2));
