#!/usr/bin/env node
// Baixa os PDFs das Revisões publicadas pelo CPC (cpc.org.br > Documentos Emitidos > Revisões).
// Cada Revisão vira uma pasta com os arquivos da página dela (documento da Revisão, termo de
// aprovação, relatório de audiência, quando houver) e um indice.json com o que foi baixado.
//
//   node scripts/baixar-revisoes-cpc.mjs <pasta-destino>                 todas as Revisões
//   node scripts/baixar-revisoes-cpc.mjs <pasta-destino> --apenas 26,28  só essas (de Pronunciamentos)
//   node scripts/baixar-revisoes-cpc.mjs <pasta-destino> --listar        só lista, não baixa
//
// Arquivo que já existe na pasta não é baixado de novo, então pode rodar de novo para pegar só as novas.
// Os PDFs ficam fora do repositório: passe uma pasta de fora (ex.: a pasta de PDFs das normas).
import { mkdir, writeFile, readFile, access } from 'node:fs/promises';
import { join, resolve } from 'node:path';

const BASE = 'https://www.cpc.org.br';
const LISTA = `${BASE}/CPC/Documentos-Emitidos/Revisoes`;
const PAUSA_MS = 500;
const CABECALHOS = { 'User-Agent': 'wikistandards-baixar-revisoes/1.0' };

const args = process.argv.slice(2);
const destino = args.find((a) => !a.startsWith('--') && args[args.indexOf(a) - 1] !== '--apenas');
const listar = args.includes('--listar');
const iApenas = args.indexOf('--apenas');
const apenas = iApenas >= 0 ? new Set(args[iApenas + 1].split(',').map((n) => Number(n))) : null;

if (!destino && !listar) {
  console.error('Uso: node scripts/baixar-revisoes-cpc.mjs <pasta-destino> [--apenas 26,28,29] [--listar]');
  process.exit(2);
}

const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

function decodificar(html) {
  return html
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ');
}

const texto = (html) => decodificar(html.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();

async function baixarTexto(url) {
  const r = await fetch(url, { headers: CABECALHOS });
  if (!r.ok) throw new Error(`${r.status} em ${url}`);
  return r.text();
}

// Linhas da tabela: <tr> com link Revisao?Id=N, título, data de aprovação e de divulgação.
function lerLista(html) {
  const revisoes = [];
  for (const [, linha] of html.matchAll(/<tr>([\s\S]*?)<\/tr>/g)) {
    const id = linha.match(/Revisao\?Id=(\d+)/)?.[1];
    if (!id) continue;
    const celulas = [...linha.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((m) => texto(m[1]));
    const [documento, titulo, aprovacao, divulgacao] = celulas;
    const numero = Number(documento.match(/\d+/)?.[0]);
    revisoes.push({ id: Number(id), documento, numero, titulo, aprovacao, divulgacao });
  }
  return revisoes;
}

// Na página da Revisão, os arquivos são links para /Arquivos/Documentos/<arquivo>.
function lerArquivos(html) {
  const caminhos = [...html.matchAll(/href="(\/Arquivos\/Documentos\/[^"]+)"/g)].map((m) => decodificar(m[1]));
  return [...new Set(caminhos)];
}

// "Revisão de Pronunciamentos Técnicos" → "Pronunciamentos"; "Revisão de Interpretações Técnicas" → "Interpretacoes".
function tipo(titulo) {
  const palavra = titulo.replace(/^Revis[ãa]o de\s+/i, '').split(' ')[0] || 'Outras';
  return palavra.normalize('NFD').replace(/[̀-ͯ]/g, '');
}

const pasta = (r) => `${tipo(r.titulo)} - Revisao ${String(r.numero).padStart(2, '0')}`;

const semAcento = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

// O site prefixa os arquivos com um número interno ("467_Revisao_01_250110.pdf"); tiramos o prefixo.
// Os acentos também saem: o site manda os nomes em Unicode decomposto e o Dropbox, ao normalizar,
// cria cópias "(Conflito de codificação Unicode)" e o arquivo deixa de ser achado na rodada seguinte.
const nomeArquivo = (caminho) => semAcento(caminho.split('/').pop().replace(/^\d+_/, ''));

const existe = (p) => access(p).then(() => true, () => false);

const todas = lerLista(await baixarTexto(LISTA));
const escolhidas = todas.filter((r) => !apenas || (tipo(r.titulo) === 'Pronunciamentos' && apenas.has(r.numero)));

if (listar) {
  for (const r of escolhidas) console.log(`${r.documento.padEnd(12)} ${r.titulo.padEnd(40)} aprovação ${r.aprovacao}  Id=${r.id}`);
  console.log(`${escolhidas.length} Revisões`);
  process.exit(0);
}

const raiz = resolve(destino);
const arquivoIndice = join(raiz, 'indice.json');
// O índice acumula: rodar com --apenas atualiza só as Revisões escolhidas.
const anterior = await readFile(arquivoIndice, 'utf8').then(JSON.parse, () => []);
const indice = new Map(anterior.map((r) => [r.id, r]));
let baixados = 0;
let pulados = 0;

for (const r of escolhidas) {
  await esperar(PAUSA_MS);
  const arquivos = lerArquivos(await baixarTexto(`${LISTA}/Revisao?Id=${r.id}`));
  const dir = join(raiz, pasta(r));
  await mkdir(dir, { recursive: true });
  const registro = { ...r, pasta: pasta(r), arquivos: [] };

  for (const caminho of arquivos) {
    const nome = nomeArquivo(caminho);
    const alvo = join(dir, nome);
    registro.arquivos.push({ nome, url: BASE + encodeURI(caminho) });
    if (await existe(alvo)) { pulados++; continue; }
    await esperar(PAUSA_MS);
    const resp = await fetch(BASE + encodeURI(caminho), { headers: CABECALHOS });
    if (!resp.ok) { console.error(`  falhou (${resp.status}): ${nome}`); continue; }
    await writeFile(alvo, Buffer.from(await resp.arrayBuffer()));
    baixados++;
    console.log(`  ${pasta(r)}/${nome}`);
  }
  if (arquivos.length === 0) console.error(`  ${pasta(r)}: nenhum arquivo na página (Id=${r.id})`);
  indice.set(r.id, registro);
}

const ordenado = todas.map((r) => indice.get(r.id)).filter(Boolean);
await writeFile(arquivoIndice, `${JSON.stringify(ordenado, null, 2)}\n`);
console.log(`${escolhidas.length} Revisões, ${baixados} arquivos baixados, ${pulados} já existiam. Índice: ${arquivoIndice}`);
