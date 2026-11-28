#!/usr/bin/env node
// Guarda "nenhuma palavra mudou": confere se uma sessão de edição mexeu em palavras das normas.
// Compara cada norma alterada (versão do git contra a árvore de trabalho) pela regra única de palavras.
//
// Uso:
//   node scripts/guardar-palavras.mjs                       normas alteradas desde o último commit
//   node scripts/guardar-palavras.mjs <norma.md>...         só as normas indicadas
//   opções: --ref <ref-do-git>            versão contra a qual comparar (padrão: HEAD)
//           --permitir-remocao "<frase>"  permite remover o bloco que começa com a frase
//                                         (pode repetir; ex.: "Termos de uso", "Notice")
//
// Código de saída: 0 = nenhuma palavra mudou; 1 = alguma palavra mudou; 2 = uso incorreto ou erro do git.
// Arquivo novo (sem versão anterior no git) é ignorado: não há com o que comparar.

import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { avaliarGuarda, descreverDiferenca } from './lib/guarda.mjs';

function git(args, cwd) {
  const r = spawnSync('git', args, { cwd, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
  return { ok: r.status === 0, saida: r.stdout, erro: r.stderr.trim() };
}

function main(argv) {
  const valores = (opcao) => argv.flatMap((a, i) => (a === opcao ? [argv[i + 1]] : []));
  const ref = valores('--ref')[0] ?? 'HEAD';
  const remocoesDeclaradas = valores('--permitir-remocao');
  const comValor = new Set(['--ref', '--permitir-remocao']);
  const indicados = argv.filter((a, i) => !a.startsWith('--') && !comValor.has(argv[i - 1]));

  const topo = git(['rev-parse', '--show-toplevel'], process.cwd());
  if (!topo.ok) {
    console.error('Não estou dentro de um repositório git.');
    return 2;
  }
  const raiz = topo.saida.trim();

  let arquivos;
  if (indicados.length) {
    arquivos = indicados.map((a) => relative(raiz, resolve(a)));
  } else {
    // -z: nomes crus, separados por NUL (sem -z o git põe entre aspas e escapa os acentos: CPC_LIQUIDAÇAO.md)
    const alterados = git(['diff', '-z', '--name-only', ref, '--', 'normas'], raiz);
    if (!alterados.ok) {
      console.error(`O git não conseguiu comparar com ${ref}: ${alterados.erro}`);
      return 2;
    }
    arquivos = alterados.saida.split('\0').filter((a) => a.endsWith('.md'));
  }

  if (!arquivos.length) {
    console.log(`Nenhuma norma alterada em relação a ${ref}: nada a conferir.`);
    return 0;
  }

  let reprovou = false;
  for (const arquivo of arquivos) {
    const anterior = git(['show', `${ref}:${arquivo}`], raiz);
    if (!anterior.ok) {
      console.log(`  –  ${arquivo}: arquivo novo (sem versão em ${ref}), nada a comparar`);
      continue;
    }
    const caminho = join(raiz, arquivo);
    if (!existsSync(caminho)) {
      console.log(`  ✖  ${arquivo}: o arquivo foi apagado`);
      reprovou = true;
      continue;
    }

    const r = avaliarGuarda(anterior.saida, readFileSync(caminho, 'utf8'), { remocoesDeclaradas });
    if (r.aprovado) {
      const nota = r.permitidas.length ? ` (${r.permitidas.length} remoção(ões) declarada(s))` : '';
      console.log(`  ✔  ${arquivo}: nenhuma palavra mudou${nota}`);
      continue;
    }
    reprovou = true;
    console.log(`  ✖  ${arquivo}: ${r.truncado ? 'texto diferente demais para comparar' : `${r.reprovadas.length} mudança(s) de palavra`}`);
    for (const d of r.reprovadas.slice(0, 10)) console.log(`     - ${descreverDiferenca(d)}`);
    if (r.reprovadas.length > 10) console.log(`     … e mais ${r.reprovadas.length - 10}`);
  }

  console.log(reprovou ? '\nAlgum texto normativo mudou: confira antes de seguir.' : '\nNenhuma palavra do texto normativo mudou.');
  return reprovou ? 1 : 0;
}

process.exitCode = main(process.argv.slice(2));
