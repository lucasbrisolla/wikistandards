#!/usr/bin/env node
// Propõe o resumo do standard-header a partir da p.1 do PDF (Comitê, tipo de documento, Correlação) e
// confere o código do título (ex.: "CPC 16 (R1)"). Por padrão só MOSTRA a diferença.
//
// Uso:  node cabecalho.mjs <norma.md> [--pdf arquivo.pdf] [--gravar]
//   --gravar  troca só a linha <p class="standard-summary"> (o título nunca é reescrito: é só conferido)

import { extrairPaginas } from './poppler.mjs';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fonteDaNorma } from './fonte.mjs';

const MINUSCULAS = new Set(['de', 'da', 'do', 'das', 'dos', 'e', 'às', 'a', 'o', 'para', 'em']);
const titulo = (s) =>
  s.toLowerCase().split(/\s+/).map((p, i) => (i && MINUSCULAS.has(p) ? p : p.charAt(0).toUpperCase() + p.slice(1))).join(' ');

/** Lê o bloco de abertura da p.1 (linhas de pdftotext sem -layout) e devolve as partes do cabeçalho. */
export function lerAbertura(textoPagina1) {
  const linhas = [];
  for (const l of textoPagina1.split('\n').map((x) => x.trim())) {
    if (/^\*?\s*Termos de uso|^Sum[aá]rio\b|^[ÍI]ndice\b/i.test(l)) break;
    if (l) linhas.push(l);
  }
  const orgao = linhas.find((l) => /^COMIT[ÊE]S?(\s|$)/i.test(l));
  const tipo = linhas.find((l) => /^(PRONUNCIAMENTO|INTERPRETA[ÇC][ÃA]O|ORIENTA[ÇC][ÃA]O)\b/i.test(l));
  const corr = linhas.join(' ').match(/Correla[çc][ãa]o às Normas.*$/i)?.[0];
  const m = tipo?.match(/^(.*?)\s+((?:CPC|ICPC|OCPC)\s+\S+(?:\s+\(R\d+\))?)\s*$/i);
  return {
    orgao: orgao && titulo(orgao),
    tipo: m ? titulo(m[1]) : tipo && titulo(tipo),
    codigo: m?.[2],
    correlacao: corr?.replace(/\s+/g, ' ').replace(/(Contabilidade) [-−—] /, '$1 – '),
  };
}

/** Monta o texto do standard-summary no padrão do site. */
export function montarResumo({ orgao, tipo, correlacao }) {
  const corr = correlacao?.replace(/\b((?:IAS|IFRS|IFRIC|SIC)\s+\d+)\b/, '<strong>$1</strong>');
  return [orgao, tipo, corr].filter(Boolean).join(' · ');
}

function main(argv) {
  const alvo = argv.find((a, i) => !a.startsWith('--') && !['--pdf', '--pdfs'].includes(argv[i - 1]));
  if (!alvo || !existsSync(alvo)) {
    console.error('Uso: node cabecalho.mjs <norma.md> [--pdf arquivo.pdf] [--gravar]');
    return 2;
  }
  const { pdf } = fonteDaNorma(alvo, { argv });
  if (!pdf) {
    console.error(`Sem fonte: não encontrei o PDF de ${alvo}.`);
    return 2;
  }
  const abertura = lerAbertura(extrairPaginas(pdf, { de: 1, ate: 1 })[0] ?? '');
  const md = readFileSync(alvo, 'utf8');
  const atual = md.match(/(<p class="standard-summary">)(.*?)(<\/p>)/);
  const tituloMd = md.match(/<h1 class="standard-title">(.*?)<\/h1>/)?.[1] ?? '';
  let problemas = 0;
  if (abertura.codigo && tituloMd && !tituloMd.startsWith(abertura.codigo)) {
    console.log(`Título: o PDF diz "${abertura.codigo}", o Markdown diz "${tituloMd}" (corrija à mão)`);
    problemas++;
  }
  if (!abertura.orgao || !abertura.tipo) {
    console.error('Não achei Comitê e tipo de documento na p.1; confira à mão.');
    return 1;
  }
  const proposto = montarResumo(abertura);
  if (!atual) {
    console.log(`A norma ainda não tem standard-header. Resumo pelo PDF (código ${abertura.codigo ?? '?'}):\n+ ${proposto}`);
    return 1;
  }
  if (atual[2] === proposto) {
    console.log(problemas ? '' : 'Cabeçalho confere com o PDF.');
    return problemas ? 1 : 0;
  }
  console.log(`- ${atual[2]}\n+ ${proposto}`);
  if (!argv.includes('--gravar')) {
    console.log('\nNada foi gravado; use --gravar.');
    return 1;
  }
  writeFileSync(alvo, md.replace(atual[0], `${atual[1]}${proposto}${atual[3]}`));
  console.log('\nResumo gravado.');
  return 0;
}

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = main(process.argv.slice(2));
