#!/usr/bin/env node
// Gera normas/INDEX.json: o índice das normas para consulta (ver scripts/lib/indice.mjs).
//   node scripts/gerar-indice.mjs           reescreve o índice
//   node scripts/gerar-indice.mjs --check   falha (exit 1) se o índice estiver desatualizado
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { montarIndice } from './lib/indice.mjs';
import { analisarTudo, ROOT } from './lib/normas.mjs';

const DEST = join(ROOT, 'normas', 'INDEX.json');
const revisoes = JSON.parse(readFileSync(join(ROOT, 'controle', 'revisoes-do-cpc.json'), 'utf8')).revisoes;
const indice = montarIndice(analisarTudo(), (p) => readFileSync(join(ROOT, p), 'utf8'), revisoes);
const json = JSON.stringify(indice, null, 2) + '\n';

if (process.argv.includes('--check')) {
  let atual = '';
  try {
    atual = readFileSync(DEST, 'utf8');
  } catch {
    // índice ainda não existe: tratado como desatualizado
  }
  if (atual !== json) {
    console.error('normas/INDEX.json está desatualizado. Rode: node scripts/gerar-indice.mjs');
    process.exit(1);
  }
  console.log('Índice de normas em dia.');
} else {
  writeFileSync(DEST, json);
  console.log(`Índice gerado: ${indice.normas.length} normas.`);
}
