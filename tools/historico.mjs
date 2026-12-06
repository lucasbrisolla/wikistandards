#!/usr/bin/env node
// Mede cada versão de uma norma no histórico do git contra o PDF: palavras, similaridade e divergências
// sem explicação. Serve para ver se alguma revisão piorou a norma (a extração do Docling, no primeiro
// commit, costuma estar mais fiel do que uma revisão que tirou texto).
//
// Uso:  node historico.mjs <norma.md> [--pdf arquivo.pdf]
// Somente leitura.

import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { verificarFidelidade } from './fidelidade.mjs';
import { fonteDaNorma } from './fonte.mjs';
import { extrairPaginas } from './poppler.mjs';
import { RAIZ_DO_SITE } from './repo.mjs';

const argv = process.argv.slice(2);
const alvo = argv.find((a, i) => !a.startsWith('--') && !['--pdf', '--pdfs'].includes(argv[i - 1]));
if (!alvo || !existsSync(alvo)) {
  console.error('Uso: node historico.mjs <norma.md> [--pdf arquivo.pdf]');
  process.exit(2);
}
const { pdf, norma: caminho } = fonteDaNorma(alvo, { argv });
if (!pdf) {
  console.error(`Sem fonte: não encontrei o PDF de ${alvo}.`);
  process.exit(2);
}
const git = (...a) => execFileSync('git', ['-c', 'core.quotepath=false', ...a], { cwd: RAIZ_DO_SITE, encoding: 'utf8', maxBuffer: 1 << 28 });

// pares (commit, nome do arquivo naquele commit), do mais antigo ao mais novo; --follow acompanha renomeações
const saida = git('log', '--follow', '--name-only', '--format=@%h %ad %s', '--date=short', '--', caminho).split('\n');
const versoes = [];
for (let i = 0; i < saida.length; i++) {
  if (!saida[i].startsWith('@')) continue;
  const nome = saida.slice(i + 1).find((x) => x.trim()) ?? caminho;
  versoes.push({ cabeca: saida[i].slice(1), nome });
}
versoes.reverse();

const paginas = extrairPaginas(pdf);
console.log(`${caminho} contra ${pdf.split('/').slice(-2).join('/')}\n`);
for (const v of versoes) {
  const hash = v.cabeca.split(' ')[0];
  let md;
  try {
    md = git('show', `${hash}:${v.nome}`);
  } catch {
    console.log(`${v.cabeca.slice(0, 60).padEnd(60)} (arquivo ${v.nome} não encontrado)`);
    continue;
  }
  const r = verificarFidelidade(paginas, md);
  console.log(`${v.cabeca.slice(0, 60).padEnd(60)} ${String(r.palavrasMarkdown).padStart(6)} palavras  ${(r.similaridade * 100).toFixed(1).padStart(5)}%  ${String(r.semExplicacao.length).padStart(4)} sem explicação`);
}
