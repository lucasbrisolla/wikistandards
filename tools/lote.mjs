// Verificação em lote: roda o verificador de fidelidade numa norma, numa família ou no acervo todo e
// resume por família. Normas sem PDF local viram "sem fonte" e não contam como falha.
//
// Funções com dependências injetáveis (extrair, ler) para testar sem poppler e sem PDFs reais.

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { verificarFidelidade } from './fidelidade.mjs';
import { localizarPdf } from './fonte.mjs';
import { extrairPaginas } from './poppler.mjs';

function listarMarkdown(pasta) {
  return readdirSync(pasta)
    .sort()
    .flatMap((nome) => {
      const caminho = join(pasta, nome);
      if (statSync(caminho).isDirectory()) return listarMarkdown(caminho);
      return nome.endsWith('.md') ? [caminho] : [];
    });
}

/**
 * Arquivos Markdown de um escopo: um arquivo .md, uma pasta (família) ou a pasta inteira de normas.
 * @param {string} alvo caminho de um .md ou de uma pasta
 */
export function listarNormas(alvo) {
  if (!existsSync(alvo)) throw new Error(`Não encontrei: ${alvo}`);
  return statSync(alvo).isDirectory() ? listarMarkdown(alvo) : [alvo];
}

/**
 * @param {string[]} arquivosMd
 * @param {{ pdfDir?: string, extrair?: Function, ler?: Function, aoTerminar?: Function, aceitasDe?: (md: string) => object[] }} [opcoes]
 *   aceitasDe: divergências aceitas da norma (controle/revisoes.json), que passam a contar como explicadas
 */
export function verificarLote(arquivosMd, { pdfDir, extrair = extrairPaginas, ler = readFileSync, aoTerminar = () => {}, aceitasDe = () => [] } = {}) {
  const itens = [];

  for (const md of arquivosMd) {
    const base = { md, familia: basename(dirname(resolve(md))), nome: basename(md, '.md').replaceAll('_', ' ') };
    const pdf = localizarPdf(md, pdfDir);
    let item;

    if (!pdf) {
      item = { ...base, pdf: null, status: 'sem-fonte' };
    } else {
      try {
        const resultado = verificarFidelidade(extrair(pdf), ler(md, 'utf8'), { aceitas: aceitasDe(md) });
        item = { ...base, pdf, resultado, status: resultado.semExplicacao.length ? 'com-divergencia' : 'verificada' };
      } catch (erro) {
        item = { ...base, pdf, status: 'erro', erro: erro.message };
      }
    }
    itens.push(item);
    aoTerminar(item);
  }

  const porFamilia = new Map();
  for (const item of itens) {
    const f = porFamilia.get(item.familia) ?? { familia: item.familia, total: 0, verificadas: 0, comDivergencia: 0, semFonte: 0, erros: 0 };
    f.total += 1;
    if (item.status === 'verificada') f.verificadas += 1;
    else if (item.status === 'com-divergencia') f.comDivergencia += 1;
    else if (item.status === 'sem-fonte') f.semFonte += 1;
    else f.erros += 1;
    porFamilia.set(item.familia, f);
  }

  return { itens, porFamilia: [...porFamilia.values()] };
}

/** 0 = nenhuma divergência sem explicação e nenhum erro (sem fonte não conta); 1 = há o que olhar. */
export function codigoDeSaida(lote) {
  return lote.itens.some((i) => i.status === 'com-divergencia' || i.status === 'erro') ? 1 : 0;
}

const pct = (x) => `${(x * 100).toFixed(1).replace('.', ',')}%`;

/** Uma linha por norma, para acompanhar o andamento. */
export function formatarItem(item) {
  const nome = item.nome.padEnd(22);
  if (item.status === 'sem-fonte') return `  –  ${nome} sem fonte (PDF não encontrado)`;
  if (item.status === 'erro') return `  !  ${nome} erro: ${item.erro}`;
  const r = item.resultado;
  const sim = pct(r.similaridadeSemExplicadas);
  return item.status === 'verificada'
    ? `  ✔  ${nome} sem divergência sem explicação (${sim})`
    : `  ✖  ${nome} ${r.semExplicacao.length} divergência(s) sem explicação (${sim})`;
}

export function formatarResumo(lote) {
  const linhas = ['Resumo por família', `  ${'família'.padEnd(22)} ${'normas'.padStart(6)} ${'limpas'.padStart(7)} ${'com divergência'.padStart(16)} ${'sem fonte'.padStart(10)}`];
  const soma = { total: 0, verificadas: 0, comDivergencia: 0, semFonte: 0, erros: 0 };
  for (const f of lote.porFamilia) {
    linhas.push(
      `  ${f.familia.padEnd(22)} ${String(f.total).padStart(6)} ${String(f.verificadas).padStart(7)} ${String(f.comDivergencia).padStart(16)} ${String(f.semFonte).padStart(10)}${f.erros ? `   (${f.erros} com erro)` : ''}`,
    );
    for (const k of Object.keys(soma)) soma[k] += f[k];
  }
  linhas.push(
    `  ${'TOTAL'.padEnd(22)} ${String(soma.total).padStart(6)} ${String(soma.verificadas).padStart(7)} ${String(soma.comDivergencia).padStart(16)} ${String(soma.semFonte).padStart(10)}${soma.erros ? `   (${soma.erros} com erro)` : ''}`,
  );
  return linhas.join('\n');
}
