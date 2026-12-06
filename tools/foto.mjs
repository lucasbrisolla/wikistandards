#!/usr/bin/env node
// Fotografa uma página do site: o topo e cada trecho de texto pedido. Para conferir à vista uma edição.
//
// Uso:  node foto.mjs <rota> ["trecho de texto" ...] [--saida pasta] [--largura 1280] [--escuro] [--ocorrencia N]
//   rota:  CPCs/CPC_00  (ou normas/CPCs/CPC_00, ou #/normas/CPCs/CPC_00)
//   saída: padrão ./fotos ; arquivos topo.png, trecho-1.png, ...
// Precisa do servidor do site no ar (SITE_URL, padrão http://127.0.0.1:8765):
//   cd .. && npm run serve
// Avisa erros de console e respostas 4xx/5xx da página.

import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium } from 'playwright';

const argv = process.argv.slice(2);
const valor = (op, padrao) => (argv.includes(op) ? argv[argv.indexOf(op) + 1] : padrao);
const comValor = new Set(['--saida', '--largura', '--ocorrencia']);
const posicionais = argv.filter((a, i) => !a.startsWith('--') && !comValor.has(argv[i - 1]));
const [rotaBruta, ...trechos] = posicionais;
if (!rotaBruta) {
  console.error('Uso: node foto.mjs <rota, ex.: CPCs/CPC_00> ["trecho" ...] [--saida pasta] [--largura 1280] [--escuro]');
  process.exit(2);
}
const rota = `#/normas/${rotaBruta.replace(/^#?\/?(normas\/)?/, '').replace(/\.md$/, '')}`;
const saida = resolve(valor('--saida', 'fotos'));
const largura = Number(valor('--largura', 1280));
const origem = process.env.SITE_URL ?? 'http://127.0.0.1:8765';

try {
  await fetch(`${origem}/index.html`);
} catch {
  console.error(`O site não respondeu em ${origem}. Suba o servidor: cd ../wikistandards && npm run serve`);
  process.exit(2);
}

mkdirSync(saida, { recursive: true });
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
const pagina = await browser.newPage({ viewport: { width: largura, height: 900 }, colorScheme: argv.includes('--escuro') ? 'dark' : 'light' });
const erros = [];
pagina.on('console', (m) => m.type() === 'error' && erros.push(m.text()));
pagina.on('response', (r) => r.status() >= 400 && erros.push(`HTTP ${r.status()} ${r.url()}`));
await pagina.goto(`${origem}/index.html${rota}`);
await pagina.locator('.markdown-section h1').first().waitFor();
await pagina.screenshot({ path: `${saida}/topo.png` });
const feitas = [`${saida}/topo.png`];
for (const [i, trecho] of trechos.entries()) {
  // só no texto da norma (o sumário lateral repete títulos); --ocorrencia N escolhe entre repetições
  const todos = pagina.locator('.markdown-section').getByText(trecho);
  const total = await todos.count();
  const n = Number(valor('--ocorrencia', 1));
  if (n > total) {
    erros.push(total ? `trecho "${trecho}" aparece ${total} vez(es); não há ocorrência ${n}` : `trecho não encontrado: "${trecho}"`);
    continue;
  }
  if (total > 1) console.error(`"${trecho}": ${total} ocorrências; fotografada a ${n}ª (--ocorrencia N para outra)`);
  const alvo = todos.nth(n - 1);
  await alvo.scrollIntoViewIfNeeded();
  await pagina.evaluate(() => window.scrollBy(0, -250));
  await pagina.screenshot({ path: `${saida}/trecho-${i + 1}.png` });
  feitas.push(`${saida}/trecho-${i + 1}.png`);
}
await browser.close();
console.log(feitas.join('\n'));
if (erros.length) {
  console.log(`\n${erros.length} problema(s):\n  ${erros.join('\n  ')}`);
  process.exitCode = 1;
}
