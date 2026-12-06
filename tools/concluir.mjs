#!/usr/bin/env node
// Fecha uma norma: confere contra o PDF (ou registra "sem fonte"), conta os <del> e pede ao estado editorial
// para concluí-la. O estado simula a norma concluída, este módulo a valida (divergência sem explicação e lint)
// e, sem problema, o estado grava tudo numa escrita só (conferência com impressão, tachados, `revisados`).
// Depois regenera a lista-mestra. Recusando, não grava nada. Não faz commit.
//
// Uso:  node concluir.mjs <norma.md>

import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { medirConferencia } from './conferencia.mjs';
import { verificarFidelidade } from './fidelidade.mjs';
import { fonteDaNorma } from './fonte.mjs';
import { extrairPaginas } from './poppler.mjs';
import { aceitasDe } from './proveniencia.mjs';
import { ESTADO, lintar, RAIZ_DO_SITE, SEM_FONTE } from './repo.mjs';

/**
 * Conclui `norma` (caminho no site) cujo arquivo é `arquivo`. `medir(arquivo)` devolve o registro de conferência
 * contra o PDF, ou SEM_FONTE. Devolve { ok: true, registro, dels } ou { ok: false, problemas: [texto] }.
 */
export function concluirNorma({ arquivo, norma, estado, medir }) {
  const texto = readFileSync(arquivo, 'utf8');
  const dels = (texto.match(/<del>/g) ?? []).length;
  const registro = medir(arquivo);
  // o estado editorial simula a norma concluída e só grava (numa escrita) se o lint não vir erro nela: os
  // defeitos que só são erro em norma revisada aparecem aqui
  const validar = (comoConcluida) => [
    ...(registro !== SEM_FONTE && registro.sem_explicacao
      ? [`${registro.sem_explicacao} divergência(s) sem explicação contra o PDF (aceite com aceitar.mjs ou corrija)`]
      : []),
    ...lintar(norma, texto, comoConcluida)
      .filter((p) => p.nivel === 'erro')
      .map((p) => `${p.regra}${p.linha ? `:${p.linha}` : ''}: ${p.msg}`),
  ];
  const r = estado.concluir(norma, { registro, dels }, validar);
  return r.ok ? { ok: true, registro, dels } : r;
}

function main(argv) {
  const alvo = argv.find((a, i) => !a.startsWith('--') && !['--pdf', '--pdfs'].includes(argv[i - 1]));
  if (!alvo || !existsSync(alvo)) {
    console.error('Uso: node concluir.mjs <norma.md>');
    return 2;
  }
  const { norma, pdf, pdfDir } = fonteDaNorma(alvo, { argv });
  const medir = (md) => {
    if (!pdf) return SEM_FONTE;
    const resultado = verificarFidelidade(extrairPaginas(pdf), readFileSync(md, 'utf8'), { aceitas: aceitasDe(ESTADO.ler(), norma) });
    return medirConferencia({ md, pdf, pdfDir, resultado });
  };
  const r = concluirNorma({ arquivo: alvo, norma, estado: ESTADO, medir });
  if (!r.ok) {
    console.error(`Ainda não está concluída (nada foi gravado):\n${r.problemas.map((p) => `  ✗ ${p}`).join('\n')}`);
    return 1;
  }
  execFileSync(process.execPath, ['scripts/gerar-lista-mestra.mjs'], { cwd: RAIZ_DO_SITE, stdio: 'ignore' });
  execFileSync(process.execPath, ['scripts/gerar-indice.mjs'], { cwd: RAIZ_DO_SITE, stdio: 'ignore' });
  const conf = r.registro === SEM_FONTE ? 'sem fonte (sem PDF)' : `${r.registro.arquivo} (${r.registro.revisao}), ${r.registro.tachados_a_conferir} linha(s) de tachado a conferir`;
  console.log(`${norma} concluída: ${r.dels} <del>; conferência: ${conf}. Lista-mestra regenerada; falta o commit.`);
  return 0;
}

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = main(process.argv.slice(2));
