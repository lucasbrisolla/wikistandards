#!/usr/bin/env node
// Linha de comando do estado editorial (scripts/lib/estado.mjs): para scripts (inclusive Python) e uso à mão.
// Muda o controle só por operações com nome; nunca edite controle/revisoes.json à mão.
//
//   node scripts/estado.mjs marcar-revisada <norma>
//   node scripts/estado.mjs registrar-tachados <norma> [n]      sem n, conta os <del> do arquivo
//   node scripts/estado.mjs incorporar-revisao <numero> <norma> recusa se a conferência da norma estiver velha
//   node scripts/estado.mjs conferencia-velha [<norma> ...]     sem norma, olha todas as conferidas
// <norma> é o caminho no site ("normas/CPCs/CPC_02.md"). --raiz <pasta> troca o repositório (testes).
// Código de saída: 0 = feito / tudo em dia; 1 = recusado, dado inválido ou conferência velha; 2 = uso errado.

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { estadoEditorial } from './lib/estado.mjs';

const USO = 'Uso: node scripts/estado.mjs marcar-revisada <norma> | registrar-tachados <norma> [n] | incorporar-revisao <numero> <norma> | conferencia-velha [<norma> ...]  [--raiz pasta]';

function main(argv) {
  const i = argv.indexOf('--raiz');
  const raiz = i >= 0 ? argv[i + 1] : join(dirname(fileURLToPath(import.meta.url)), '..');
  const [comando, ...args] = i >= 0 ? [...argv.slice(0, i), ...argv.slice(i + 2)] : argv;
  const estado = estadoEditorial(raiz);
  const operacoes = {
    'marcar-revisada': ([norma]) => norma && (estado.marcarRevisada(norma), `${norma} em revisados.`),
    'registrar-tachados': ([norma, n]) => {
      if (!norma) return null;
      const total = n === undefined ? (readFileSync(join(raiz, norma), 'utf8').match(/<del>/g) ?? []).length : Number(n);
      estado.registrarTachados(norma, total);
      return `${norma}: ${total} <del> em tachados.`;
    },
    'incorporar-revisao': ([numero, norma]) => numero && norma && (estado.incorporarRevisao(Number(numero), norma), `${norma}: Revisão ${numero} incorporada.`),
    'conferencia-velha': (normas) => {
      const alvo = normas.length ? normas : Object.keys(estado.ler().proveniencia);
      const velhas = alvo.map((n) => estado.conferenciaVelha(n)).filter(Boolean);
      if (velhas.length) throw new Error(`${velhas.join('\n')}\n${velhas.length} conferência(s) a refazer (verificar-fidelidade --registrar, nas ferramentas locais).`);
      return `${alvo.length} conferência(s) em dia.`;
    },
  };
  const operacao = operacoes[comando];
  if (!operacao) {
    console.error(USO);
    return 2;
  }
  try {
    const msg = operacao(args);
    if (!msg) {
      console.error(USO);
      return 2;
    }
    console.log(msg);
    return 0;
  } catch (e) {
    console.error(e.message);
    return 1;
  }
}

process.exitCode = main(process.argv.slice(2));
