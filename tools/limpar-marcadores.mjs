#!/usr/bin/env node
// Remove da norma os marcadores `<!-- image -->` que são o logo repetido do cabeçalho do PDF,
// mantendo os que são figuras reais ou incertos. Por padrão só MOSTRA o que faria.
//
// Uso:
//   node limpar-marcadores.mjs <norma.md>               mostra o plano e o diff; não grava
//   node limpar-marcadores.mjs <norma.md> --gravar      grava (depois de provar que nenhuma palavra mudou)
//   opções: --pdf <arquivo.pdf>   --pdfs <pasta de PDFs>

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';
import { fonteDaNorma } from './fonte.mjs';
import { classificarMarcadores, formatarPlano } from './marcadores.mjs';
import { extrairPaginas, listarImagens } from './poppler.mjs';
import { confirmarSemMudarPalavras, normalizar } from './repo.mjs';

function valorDe(argv, opcao) {
  const i = argv.indexOf(opcao);
  return i >= 0 ? argv[i + 1] : undefined;
}

function main(argv) {
  const gravar = argv.includes('--gravar');
  const comValor = new Set(['--pdf', '--pdfs']);
  const caminhoMd = argv.find((a, i) => !a.startsWith('--') && !comValor.has(argv[i - 1]));
  if (!caminhoMd) {
    console.error('Uso: node limpar-marcadores.mjs <norma.md> [--gravar] [--pdf arquivo.pdf] [--pdfs pasta]');
    return 2;
  }
  if (!existsSync(caminhoMd)) {
    console.error(`Markdown não encontrado: ${caminhoMd}`);
    return 2;
  }

  const { pdf } = fonteDaNorma(caminhoMd, { argv });
  if (!pdf) {
    console.error(`Sem fonte: não encontrei o PDF de ${basename(caminhoMd)}. Use --pdf <arquivo.pdf> ou --pdfs <pasta>.`);
    return 2;
  }

  const original = readFileSync(caminhoMd, 'utf8');
  const plano = classificarMarcadores(extrairPaginas(pdf), original, listarImagens(pdf));
  console.log(formatarPlano(plano, { nome: basename(caminhoMd, '.md').replaceAll('_', ' '), gravar }));

  if (!plano.logos.length) {
    console.log('\nNenhum logo a remover.');
    return 0;
  }

  const { texto, alteracoes } = normalizar(original, { removerLinhas: new Set(plano.logos.map((l) => l.linha)) });
  const remocoes = alteracoes.filter((a) => a.tipo === 'remocao');
  const espacos = alteracoes.length - remocoes.length;
  console.log(`\n${remocoes.length} marcador(es) de logo saem; ${espacos} linha(s) com espaço duplo também seriam normalizadas.`);

  if (!gravar) {
    console.log('Nada foi gravado. Use --gravar para aplicar.');
    return 0;
  }

  confirmarSemMudarPalavras(original, texto);
  writeFileSync(caminhoMd, texto);
  console.log('Gravado (nenhuma palavra mudou).');
  return 0;
}

try {
  process.exitCode = main(process.argv.slice(2));
} catch (erro) {
  console.error(erro.message);
  process.exitCode = 2;
}
