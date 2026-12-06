#!/usr/bin/env node
// Passos de estrutura que se repetem em toda norma crua do Docling. Cada passo é uma função pura
// (linhas → linhas); a linha de comando mostra o que mudaria e só grava com --gravar.
//
// Uso:  node estruturar.mjs <norma.md> --passo <nome>[,<nome>…] [--notas 1,2,5] [--linhas 74,111] [--gravar]
// Passos:
//   termos      tira os blocos "## * Termos de uso" e "## * Notice" (até a tabela do sumário)
//   sumario     junta o sumário partido em várias tabelas
//   alineas     "3. (a)" → "- (a)"; "3. (b1)" → "- (b1)"; romanas "(ii)" aninhadas sob a alínea de letra
//   itens       "- B1." / "- IE55." / "- 43A." e "## IE16." / "## 30. … :" viram parágrafo; tira número inventado ("6. 2A."); separa itens de letra colados
//   cortados    emenda parágrafos partidos na quebra de página; notas de rodapé no meio vão para depois
//   emendar     emenda só as linhas de --linhas (parágrafo partido com continuação em maiúscula, que pede
//               conferência no PDF); sem --linhas, lista os candidatos do lint (paragrafo-cortado-maiuscula)
//   notas       "N Texto" no começo da linha vira "<sup>N</sup> Texto" (só os números passados em --notas)
//   emendadas   "- (a) …; e (b) …" vira duas alíneas
//   tachados    linha em branco entre o tachado e o item vizinho colado

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { alineaEmendada, alineaNumerada, itemColado, itemEmLista, paragrafosCortados, paragrafosCortadosMaiuscula, romanaSemRecuo, tachadoColado } from './repo.mjs';


export function termos(L) {
  const i = L.findIndex((l) => l === '## * Termos de uso');
  if (i < 0) return L;
  const fim = L.findIndex((l, k) => k > i && (l.startsWith('|') || (l.startsWith('## ') && l !== '## * Notice')));
  if (fim < 0) throw new Error('não achei o fim do bloco de termos');
  return [...L.slice(0, i), ...L.slice(fim)];
}

export function sumario(L) {
  const out = [...L];
  const i = out.findIndex((l) => /^\| (Sumário|Índice)\b/.test(l));
  if (i < 0) return L;
  let k = i;
  for (;;) {
    while (out[k]?.startsWith('|')) k++;
    // pedaço seguinte: linha em branco, linha de tabela e separador
    if (out[k] === '' && out[k + 1]?.startsWith('|') && /^\|[-| :]+\|$/.test(out[k + 2] ?? '')) out.splice(k, 1), out.splice(k + 1, 1);
    else return out;
  }
}

export function alineas(L) {
  // "3. (a)" vira "- (a)" (defeito alinea-quebrada) e a romana em lista recua sob a alínea de letra
  return romanaSemRecuo.consertar(alineaNumerada.consertar(L));
}

/** Alínea emendada na anterior ("- (a) …; e (b) …") vira duas linhas. */
export const emendadas = (L) => alineaEmendada.consertar(L);

export function itens(L) {
  const linhas = L.map((l) => {
    l = itemEmLista.consertar(l); // item que virou lista ("- IE55.") ou título ("## IE16.", "##### 70K.")
    const inventado = /^\d+\. (\d+[A-Z]+\. .*)$/.exec(l); // "6. 2A. texto": número de lista do conversor
    return inventado ? inventado[1] : l;
  });
  return itemColado.consertar(linhas); // linha em branco antes do item colado no parágrafo de cima
}

// Emenda a linha i (índice 0) ao próximo parágrafo; notas de rodapé no meio vão para depois.
function emendarEm(out, i) {
  let j = i + 1;
  const notas = [];
  for (;;) {
    while (out[j] === '') j++;
    if (out[j]?.startsWith('<sup>')) notas.push(out[j++]);
    else break;
  }
  if (j >= out.length) throw new Error(`linha ${i + 1}: não há parágrafo seguinte para emendar`);
  const juntado = /[a-zà-ú]-$/.test(out[i]) ? `${out[i]}${out[j].replace(/^\s*/, '')}` : `${out[i]} ${out[j].replace(/^\s*(?:- )?/, '')}`;
  out.splice(i, j - i + 1, juntado, ...notas.flatMap((x) => ['', x]));
}

export function cortados(L) {
  const out = [...L];
  for (const n of [...paragrafosCortados(out)].reverse()) if (!out[n - 1].startsWith('<sup>')) emendarEm(out, n - 1);
  return out;
}

/** Emenda só as linhas pedidas (a partir de 1), de baixo para cima para os números não andarem. */
export function emendar(L, linhas) {
  const out = [...L];
  for (const n of [...new Set(linhas.map(Number))].sort((a, b) => b - a)) {
    if (!out[n - 1]?.trim()) throw new Error(`linha ${n}: vazia ou fora do arquivo`);
    emendarEm(out, n - 1);
  }
  return out;
}

export function notas(L, numeros) {
  const set = new Set(numeros.map(String));
  return L.map((l) => {
    const m = /^(\d{1,2}) +(?=\S)/.exec(l);
    return m && set.has(m[1]) && !/^\d+\. /.test(l) ? `<sup>${m[1]}</sup> ${l.slice(m[0].length)}` : l;
  });
}

export function tachados(L) {
  return tachadoColado.consertar(L); // linha em branco entre o tachado e o item vizinho (defeito tachado-colado)
}

export const PASSOS = { termos, sumario, alineas, emendadas, itens, cortados, emendar, notas, tachados };

function main(argv) {
  const alvo = argv.find((a, i) => !a.startsWith('--') && !['--passo', '--notas', '--linhas'].includes(argv[i - 1]));
  const nomes = (argv.includes('--passo') ? argv[argv.indexOf('--passo') + 1] : '').split(',').filter(Boolean);
  if (!alvo || !existsSync(alvo) || !nomes.length || nomes.some((n) => !PASSOS[n])) {
    console.error(`Uso: node estruturar.mjs <norma.md> --passo ${Object.keys(PASSOS).join('|')}[,…] [--notas 1,2] [--gravar]`);
    return 2;
  }
  const numeros = argv.includes('--notas') ? argv[argv.indexOf('--notas') + 1].split(',') : [];
  if (nomes.includes('notas') && !numeros.length) {
    console.error('O passo "notas" precisa de --notas com os números das notas (ex.: --notas 1,2,5).');
    return 2;
  }
  const linhas = argv.includes('--linhas') ? argv[argv.indexOf('--linhas') + 1].split(',') : [];
  const antes = readFileSync(alvo, 'utf8').split('\n');
  if (nomes.includes('emendar') && !linhas.length) {
    const cand = paragrafosCortadosMaiuscula(antes);
    for (const n of cand) {
      let j = n;
      while (j < antes.length && (antes[j] === '' || antes[j].startsWith('<sup>'))) j++;
      console.log(`${String(n).padStart(5)}  …${antes[n - 1].slice(-50)}  ||  ${antes[j].slice(0, 50)}…`);
    }
    console.log(`\n${cand.length} candidato(s). Confira no PDF e rode de novo com --linhas N,M para emendar os que forem parágrafo partido;\no que for título em texto simples vira título (#).`);
    return cand.length ? 1 : 0;
  }
  let L = antes;
  for (const n of nomes) {
    const anterior = L;
    L = n === 'notas' ? notas(L, numeros) : n === 'emendar' ? emendar(L, linhas) : PASSOS[n](L);
    const mudou = L.length !== anterior.length || L.some((l, k) => l !== anterior[k]);
    console.log(`${n.padEnd(9)} ${mudou ? `${Math.abs(L.length - anterior.length)} linha(s) a mais/menos, ${L.filter((l, k) => l !== anterior[k]).length} diferente(s)` : 'nada a fazer'}`);
  }
  if (!argv.includes('--gravar')) {
    console.log('\nNada foi gravado; use --gravar.');
    return 0;
  }
  writeFileSync(alvo, L.join('\n'));
  console.log('\nGravado. Rode o guarda de palavras e o verificador.');
  return 0;
}

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = main(process.argv.slice(2));
