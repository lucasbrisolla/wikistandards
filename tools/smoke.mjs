#!/usr/bin/env node
// Teste de fumaça do site no navegador (Playwright): abre o site de verdade, nos temas claro e
// escuro, e confere o que as validações estáticas não alcançam.
//
//   - sem erro de console, erro de página nem resposta 4xx/5xx do próprio site
//   - item ativo da sidebar correto em cada rota
//   - botão de revogados: escondido sem trecho revogado; no sumário (desktop) ou no artigo (celular)
//   - busca: abre com "/", lista resultados, navega por setas, fecha com Esc e devolve o foco
//   - contraste real (estilo computado) do texto visível, em páginas e com a busca aberta
//
// Uso:
//   npm install && npx playwright install chromium     (uma vez, nesta pasta)
//   npm run smoke
//   SITE_DIR=/caminho/do/wikistandards npm run smoke    (padrão: a pasta acima de tools/)
//   CHROMIUM_PATH=/caminho/do/chrome npm run smoke      (para usar um Chromium já instalado)
//
// Ferramenta local, fora do repositório: o site não depende do Playwright.
// Sobe o próprio servidor estático; só o Docsify e as fontes vêm da internet (CDN).

import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const RAIZ = resolve(process.env.SITE_DIR || fileURLToPath(new URL('..', import.meta.url))) + '/';
const TIPOS = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
};

// rota -> item(ns) ativo esperado na sidebar
const ROTAS = [
  { rota: '', nome: 'home', ativo: ['Início'], revogado: false },
  { rota: '#/catalogo/cpc-map', nome: 'catálogo CPC', ativo: ['CPC'], revogado: false },
  { rota: '#/normas/CPCs/CPC_06', nome: 'CPC 06 (sem revogado)', ativo: [], revogado: false },
  { rota: '#/normas/CPCs/CPC_35', nome: 'CPC 35 (com revogado)', ativo: [], revogado: true },
];

const falhas = [];
const falhar = (contexto, mensagem) => falhas.push(`[${contexto}] ${mensagem}`);

// ---------- servidor estático ----------

function iniciarServidor() {
  const servidor = createServer(async (req, res) => {
    try {
      const caminho = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      let arquivo = normalize(join(RAIZ, caminho));
      if (!arquivo.startsWith(RAIZ)) {
        res.writeHead(403).end();
        return;
      }
      if ((await stat(arquivo)).isDirectory()) {
        arquivo = join(arquivo, 'index.html');
      }
      res.writeHead(200, { 'Content-Type': TIPOS[extname(arquivo)] || 'application/octet-stream' });
      res.end(await readFile(arquivo));
    } catch {
      res.writeHead(404).end('não encontrado');
    }
  });
  return new Promise((resolver) => {
    servidor.listen(0, '127.0.0.1', () => resolver({ servidor, origem: `http://127.0.0.1:${servidor.address().port}` }));
  });
}

// ---------- auditoria de contraste (roda dentro da página) ----------

function auditarContraste() {
  const parse = (cor) => {
    const m = cor.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const [r, g, b, a = 1] = m[1].split(/[,\s/]+/).filter(Boolean).map(Number);
    return [r, g, b, a];
  };
  const canal = (v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const lum = ([r, g, b]) => 0.2126 * canal(r) + 0.7152 * canal(g) + 0.0722 * canal(b);
  const razao = (x, y) => {
    const [a, b] = [lum(x), lum(y)].sort((p, q) => q - p);
    return (a + 0.05) / (b + 0.05);
  };
  const sobre = (topo, base) => topo.slice(0, 3).map((v, i) => Math.round(v * topo[3] + base[i] * (1 - topo[3])));

  // fundo efetivo: camadas semitransparentes compostas até achar uma opaca; imagem/gradiente = não avalia
  const fundo = (el) => {
    const camadas = [];
    for (let e = el; e; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (cs.backgroundImage !== 'none') return null;
      const cor = parse(cs.backgroundColor);
      if (cor && cor[3] > 0) {
        camadas.push(cor);
        if (cor[3] === 1) break;
      }
    }
    let base = [255, 255, 255];
    for (let i = camadas.length - 1; i >= 0; i -= 1) base = sobre(camadas[i], base);
    return base;
  };

  const vistos = new Set();
  const problemas = [];
  document.body.querySelectorAll('*').forEach((el) => {
    if (!el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) return;
    const temTexto = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (!temTexto) return;
    const cs = getComputedStyle(el);
    const bg = fundo(el);
    const fgBruta = parse(cs.color);
    if (!bg || !fgBruta) return;
    const fg = fgBruta[3] < 1 ? sobre(fgBruta, bg) : fgBruta;
    const tamanho = parseFloat(cs.fontSize);
    const grande = tamanho >= 24 || (tamanho >= 18.66 && Number(cs.fontWeight) >= 700);
    const minimo = grande ? 3 : 4.5;
    const valor = razao(fg, bg);
    if (valor >= minimo) return;
    const chave = `${el.tagName}.${el.className}|${fg}|${bg}`;
    if (vistos.has(chave)) return;
    vistos.add(chave);
    problemas.push(`${valor.toFixed(2)}:1 (mín. ${minimo}) ${el.tagName.toLowerCase()}${el.className ? `.${String(el.className).split(' ')[0]}` : ''} "${el.textContent.trim().slice(0, 30)}" rgb(${fg}) sobre rgb(${bg})`);
  });
  return problemas;
}

// ---------- cenários ----------

async function abrir(browser, origem, opcoes, rota, contexto) {
  const ctx = await browser.newContext(opcoes);
  const pagina = await ctx.newPage();
  pagina.on('pageerror', (e) => falhar(contexto, `erro de página: ${e.message}`));
  pagina.on('console', (m) => {
    if (m.type() === 'error' && m.location().url.startsWith(origem)) falhar(contexto, `erro de console: ${m.text()}`);
  });
  pagina.on('response', (r) => {
    if (r.url().startsWith(origem) && r.status() >= 400) falhar(contexto, `HTTP ${r.status()} em ${r.url().replace(origem, '')}`);
  });
  pagina.on('requestfailed', (r) => {
    // ERR_ABORTED = o navegador cancelou (ex.: o logo claro trocado pelo escuro); não é falha
    if (r.url().startsWith(origem) && !/ERR_ABORTED/.test(r.failure()?.errorText || '')) falhar(contexto, `requisição falhou: ${r.url().replace(origem, '')}`);
  });
  await pagina.goto(`${origem}/index.html${rota}`, { waitUntil: 'networkidle' });
  await pagina.waitForSelector('#main-content');
  await pagina.waitForSelector('.sidebar-quick-list li', { state: 'attached' });
  await pagina.waitForTimeout(400);
  return { ctx, pagina };
}

async function conferirRota(browser, origem, tema, def) {
  const contexto = `${tema} · ${def.nome}`;
  const { ctx, pagina } = await abrir(browser, origem, { viewport: { width: 1400, height: 900 }, colorScheme: tema }, def.rota, contexto);

  const modo = await pagina.evaluate(() => document.body.dataset.themeMode);
  if (modo !== tema) falhar(contexto, `tema aplicado "${modo}", esperado "${tema}"`);

  const ativos = await pagina.$$eval('.sidebar-nav li.active > a', (as) => as.map((a) => a.textContent.trim()));
  if (JSON.stringify(ativos) !== JSON.stringify(def.ativo)) {
    falhar(contexto, `item ativo da sidebar: [${ativos}], esperado [${def.ativo}]`);
  }

  const botao = await pagina.evaluate(() => {
    const s = document.getElementById('revoked-switcher');
    return { escondido: !s || s.hidden, pai: s?.parentElement?.id || '', contagem: document.querySelectorAll('.revoked-fragment').length };
  });
  if (def.revogado && (botao.escondido || botao.pai !== 'page-toc' || !botao.contagem)) {
    falhar(contexto, `botão de revogados deveria estar no sumário com contagem (obtido: ${JSON.stringify(botao)})`);
  }
  if (!def.revogado && !botao.escondido) falhar(contexto, 'botão de revogados deveria estar escondido');

  for (const problema of await pagina.evaluate(auditarContraste)) falhar(contexto, `contraste ${problema}`);
  await ctx.close();
}

async function conferirBusca(browser, origem, tema) {
  const contexto = `${tema} · busca`;
  const { ctx, pagina } = await abrir(browser, origem, { viewport: { width: 1400, height: 900 }, colorScheme: tema }, '', contexto);

  await pagina.keyboard.press('/');
  await pagina.waitForSelector('#catalog-search-host:not([hidden])');
  await pagina.keyboard.type('ifrs 16');
  await pagina.waitForSelector('[role="option"]');

  const opcoes = await pagina.$$eval('[role="option"]', (o) => o.length);
  if (!opcoes) falhar(contexto, 'busca por "ifrs 16" não retornou resultados');

  const ativoInicial = await pagina.getAttribute('#catalog-search-input', 'aria-activedescendant');
  if (!ativoInicial) falhar(contexto, 'campo sem aria-activedescendant');

  if (opcoes > 1) {
    await pagina.keyboard.press('ArrowDown');
    const ativoDepois = await pagina.getAttribute('#catalog-search-input', 'aria-activedescendant');
    if (ativoDepois === ativoInicial) falhar(contexto, 'seta para baixo não moveu o item ativo');
  }

  for (const problema of await pagina.evaluate(auditarContraste)) falhar(contexto, `contraste (busca aberta) ${problema}`);

  await pagina.keyboard.press('Escape');
  await pagina.waitForSelector('#catalog-search-host', { state: 'hidden' });
  const foco = await pagina.evaluate(() => document.activeElement.id);
  if (foco !== 'catalog-search-launcher') falhar(contexto, `foco após Esc em "${foco}", esperado o botão de busca`);
  await ctx.close();
}

async function conferirCelular(browser, origem) {
  const contexto = 'celular · CPC 35';
  const { ctx, pagina } = await abrir(
    browser,
    origem,
    { viewport: { width: 390, height: 844 }, colorScheme: 'light', hasTouch: true, isMobile: true },
    '#/normas/CPCs/CPC_35',
    contexto,
  );

  const pai = await pagina.evaluate(() => document.getElementById('revoked-switcher')?.parentElement?.id);
  if (pai !== 'main-content') falhar(contexto, `botão de revogados em "${pai}", esperado o artigo (main-content)`);

  const larguraPagina = await pagina.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  if (larguraPagina > 0) falhar(contexto, `rolagem horizontal de ${larguraPagina}px`);

  await pagina.tap('#catalog-search-launcher');
  await pagina.waitForSelector('#catalog-search-host:not([hidden])');
  const modal = await pagina.$eval('#catalog-search-modal', (m) => {
    const r = m.getBoundingClientRect();
    return { largura: Math.round(r.width), altura: Math.round(r.height), janelaL: innerWidth, janelaA: innerHeight };
  });
  if (modal.largura !== modal.janelaL || modal.altura !== modal.janelaA) {
    falhar(contexto, `busca deveria ocupar a tela inteira: ${JSON.stringify(modal)}`);
  }
  await ctx.close();
}

// Tabelas: bordas na coluna de texto, cabeçalho à esquerda (salvo alinhamento pedido no Markdown) e
// célula curta (intervalo de itens, valor) numa linha só. Tabelas HTML (CPC 00) e Markdown (CPC 46).
const ROTAS_DE_TABELA = ['#/normas/CPCs/CPC_00', '#/normas/CPCs/CPC_46'];
const LARGURAS_DE_TABELA = [1280, 390];

async function conferirTabelas(browser, origem, rota, largura) {
  const contexto = `tabelas · ${rota.split('/').pop()} · ${largura}px`;
  const { ctx, pagina } = await abrir(browser, origem, { viewport: { width: largura, height: 900 }, colorScheme: 'light' }, rota, contexto);
  await pagina.waitForSelector('.markdown-section > table');
  const problemas = await pagina.evaluate(() => {
    const sec = document.querySelector('.markdown-section');
    const texto = [...sec.children].find((e) => e.tagName === 'P' && e.getBoundingClientRect().width > 0).getBoundingClientRect();
    const linhas = (c) => {
      const r = document.createRange();
      r.selectNodeContents(c);
      return new Set([...r.getClientRects()].map((x) => Math.round(x.top))).size;
    };
    const achados = [];
    [...sec.querySelectorAll(':scope > table')].forEach((t, i) => {
      const r = t.getBoundingClientRect();
      if (Math.round(r.left - texto.left) !== 0 || Math.round(r.right - texto.right) > 0)
        achados.push(`tabela ${i + 1}: bordas fora da coluna de texto (esquerda ${Math.round(r.left - texto.left)}px, direita ${Math.round(r.right - texto.right)}px)`);
      for (const th of t.querySelectorAll('th')) {
        if (th.style.textAlign || th.getAttribute('align') || th.colSpan > 1) continue;
        if (!['left', 'start'].includes(getComputedStyle(th).textAlign)) {
          achados.push(`tabela ${i + 1}: cabeçalho "${th.textContent.trim().slice(0, 30)}" não está à esquerda`);
          break;
        }
      }
      const quebradas = [...t.querySelectorAll('td, th')].filter((c) => {
        const s = c.textContent.trim();
        return s && s.length <= 12 && linhas(c) > 1;
      });
      if (quebradas.length) achados.push(`tabela ${i + 1}: ${quebradas.length} célula(s) curta(s) em duas linhas (ex.: "${quebradas[0].textContent.trim()}")`);
    });
    return achados;
  });
  for (const p of problemas.slice(0, 5)) falhar(contexto, p);
  if (problemas.length > 5) falhar(contexto, `… e mais ${problemas.length - 5}`);
  await ctx.close();
}

// ---------- execução ----------

const { servidor, origem } = await iniciarServidor();
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
  args: process.env.CI ? ['--no-sandbox'] : [],
});

try {
  for (const tema of ['light', 'dark']) {
    for (const def of ROTAS) {
      await conferirRota(browser, origem, tema, def);
    }
    await conferirBusca(browser, origem, tema);
  }
  await conferirCelular(browser, origem);
  for (const rota of ROTAS_DE_TABELA) for (const largura of LARGURAS_DE_TABELA) await conferirTabelas(browser, origem, rota, largura);
} finally {
  await browser.close();
  servidor.close();
}

if (falhas.length) {
  console.log(`\n${falhas.length} falha(s):`);
  falhas.forEach((f) => console.log(`  ✖ ${f}`));
  process.exitCode = 1;
} else {
  console.log(`Teste de fumaça ok: ${ROTAS.length} rotas × 2 temas, busca nos 2 temas, celular e tabelas (${ROTAS_DE_TABELA.length} páginas × ${LARGURAS_DE_TABELA.length} larguras).`);
}
