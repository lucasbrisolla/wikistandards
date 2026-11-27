#!/usr/bin/env node
// Regras mecânicas do site (interface e navegação). Rápido e sem navegador: roda no `npm run check`.
// Contraste fica em verificar-contraste.mjs.
//
//   1. Tamanho de texto: em rem e nunca abaixo de 0.8125rem (13px) em assets/site.css
//   2. Valor de cache: o mesmo em assets/site.js e em todos os ?v= do index.html
//   3. Navegação: cada link de _sidebar.md e de home.md aponta para uma página que existe

import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const RAIZ = fileURLToPath(new URL('..', import.meta.url));
const ler = (caminho) => readFileSync(join(RAIZ, caminho), 'utf8');
const erros = [];

// ---------- 1. tamanho de texto ----------

const MINIMO_REM = 0.8125;
ler('assets/site.css').split('\n').forEach((linha, i) => {
  const m = linha.match(/font-size:\s*([\d.]+)(px|rem)\b/);
  if (!m) return;
  const [, numero, unidade] = m;
  if (unidade === 'px') {
    erros.push(`assets/site.css:${i + 1}: font-size em px (${numero}px) — use rem`);
  } else if (Number(numero) < MINIMO_REM) {
    erros.push(`assets/site.css:${i + 1}: font-size ${numero}rem abaixo do mínimo de ${MINIMO_REM}rem`);
  }
});

// ---------- 2. valor de cache ----------

const doScript = [...ler('assets/site.js').matchAll(/cacheBuster\s*=\s*'([^']+)'/g)].map((m) => m[1]);
const doHtml = [...ler('index.html').matchAll(/\?v=([\w.-]+)/g)].map((m) => m[1]);
const valores = new Set([...doScript, ...doHtml]);
if (!doScript.length || !doHtml.length) {
  erros.push('valor de cache não encontrado em assets/site.js ou index.html');
} else if (valores.size > 1) {
  erros.push(`valor de cache diferente entre site.js e index.html: ${[...valores].join(', ')}`);
}

// ---------- 3. links de navegação ----------

function paginaExiste(rota) {
  const limpa = decodeURIComponent(rota.replace(/\\([()])/g, '$1')).replace(/^\/+/, '').split(/[?#]/)[0];
  if (limpa === '') return existsSync(join(RAIZ, 'home.md'));
  if (limpa.endsWith('/')) return existsSync(join(RAIZ, limpa, 'README.md'));
  return existsSync(join(RAIZ, `${limpa}.md`)) || existsSync(join(RAIZ, limpa));
}

for (const arquivo of ['_sidebar.md', 'home.md']) {
  const texto = ler(arquivo);
  const rotas = [
    ...[...texto.matchAll(/\]\((\/[^)\s]*(?:\\.[^)\s]*)*)\)/g)].map((m) => m[1]),
    ...[...texto.matchAll(/href="#(\/[^"]*)"/g)].map((m) => m[1]),
  ];
  rotas.forEach((rota) => {
    if (!paginaExiste(rota)) erros.push(`${arquivo}: link para página inexistente: ${rota}`);
  });
}

if (erros.length) {
  erros.forEach((erro) => console.log(`  ✖ ${erro}`));
  console.log(`\n${erros.length} problema(s) em lint-site.`);
  process.exitCode = 1;
} else {
  console.log('lint-site ok (tamanhos de texto, valor de cache, links de navegação).');
}
