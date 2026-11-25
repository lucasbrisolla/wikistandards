#!/usr/bin/env node
// Normaliza o ruído mecânico de normas em Markdown (hoje: espaços duplicados) sem mudar palavras.
//
// Uso:
//   node scripts/normalizar.mjs <norma.md>...            mostra o diff do que mudaria; NÃO grava
//   node scripts/normalizar.mjs <norma.md>... --gravar   grava (depois de provar que nenhuma palavra mudou)
//   opção: --max N   quantas linhas alteradas mostrar por arquivo (padrão 8)

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { confirmarSemMudarPalavras, normalizar } from './lib/normalizador.mjs';

const argv = process.argv.slice(2);
const gravar = argv.includes('--gravar');
const iMax = argv.indexOf('--max');
const max = iMax >= 0 ? Number(argv[iMax + 1]) : 8;
const arquivos = argv.filter((a, i) => !a.startsWith('--') && argv[i - 1] !== '--max');

if (!arquivos.length) {
  console.error('Uso: node scripts/normalizar.mjs <norma.md>... [--gravar] [--max N]');
  process.exit(2);
}

const mostrar = (texto) => texto.replace(/ /g, '·'); // deixa os espaços visíveis no diff
let falhou = false;
let total = 0;

for (const arquivo of arquivos) {
  const caminho = resolve(arquivo);
  if (!existsSync(caminho)) {
    console.error(`Arquivo não encontrado: ${arquivo}`);
    falhou = true;
    continue;
  }

  const original = readFileSync(caminho, 'utf8');
  const { texto, alteracoes } = normalizar(original);
  const nome = relative(process.cwd(), caminho);

  if (!alteracoes.length) {
    console.log(`${nome}: nada a normalizar`);
    continue;
  }
  total += alteracoes.length;
  console.log(`${nome}: ${alteracoes.length} linha(s) ${gravar ? 'normalizada(s)' : 'mudariam'}`);

  if (!gravar) {
    for (const { linha, antes, depois } of alteracoes.slice(0, max)) {
      console.log(`  L${linha}`);
      console.log(`  - ${mostrar(antes).slice(0, 110)}`);
      console.log(`  + ${mostrar(depois).slice(0, 110)}`);
    }
    if (alteracoes.length > max) console.log(`  … e mais ${alteracoes.length - max} linha(s)`);
    continue;
  }

  try {
    confirmarSemMudarPalavras(original, texto);
    writeFileSync(caminho, texto);
    console.log('  gravado (nenhuma palavra mudou)');
  } catch (erro) {
    console.error(`  ${erro.message}`);
    falhou = true;
  }
}

if (!gravar && total) console.log('\nNada foi gravado. Use --gravar para aplicar.');
process.exit(falhou ? 1 : 0);
