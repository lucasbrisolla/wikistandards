#!/usr/bin/env node
// Lê um documento de Revisão do CPC e mostra o que ele inclui (sublinhado) e exclui (tachado), linha a linha.
// Só poppler, como o tachados.mjs: caixa de cada palavra e imagem da página.
//
// Uso:  node marcas-revisao.mjs <revisao.pdf> [--paginas 2-10] [--tudo]
//       node marcas-revisao.mjs <revisao.pdf> --secao "ICPC 01" [--tudo]   só a seção dessa norma
//       node marcas-revisao.mjs <revisao.pdf> --auditar <norma.md> [--secao "CPC 04"] [--data "10 de outubro"]
// Saída: [-palavra-] = tachada (sai), {+palavra+} = sublinhada (entra). Sem --tudo, só as linhas com marca.
// A seção de cada norma é recortada pelo número da seção ("31." seguido de "Altera…"/"Inclui…"), nunca por
// um número fixo de linhas. --auditar confere a norma contra a seção: todo trecho sublinhado tem de estar no
// texto em vigor (fora de <del> e das notas "(Alterado/Incluído pela Revisão…)") e nenhum trecho tachado de
// 4+ palavras pode continuar nele. "XXXXX" (dia e mês em branco no documento, antes de "de 2025") vale --data. Sai com 1 se faltar algo.
// Também avisa o item alterado/incluído que acaba sem pontuação (a leitura perde a que o documento tacha com o texto antigo).
// Limite conhecido: traço que cobre menos de 92% da palavra (número curto, às vezes) escapa; confira na imagem.

import { existsSync, readFileSync } from 'node:fs';
import { abrirPdf } from './poppler.mjs';
import { palavrasDe } from './repo.mjs';
import { estaSublinhada, estaTachada } from './tachados.mjs';

const caixa = (w) => ({ x0: w.x0, x1: w.x1, y0: w.y0, y1: w.y1 });

/** Marca de cada palavra (caixas em pixels da imagem): 'tachada', 'sublinhada' ou null. Tachado vence. */
export function marcar(img, linha, daPagina) {
  const vizinhas = daPagina.map(caixa);
  return linha.map((w) => (estaTachada(img, caixa(w)) ? 'tachada' : estaSublinhada(img, caixa(w), vizinhas) ? 'sublinhada' : null));
}

/** Junta palavras vizinhas com a mesma marca: "[-a b-]" em vez de "[-a-] [-b-]". */
export function formatar(linha, marcas) {
  const partes = [];
  linha.forEach((w, i) => {
    const ultima = partes.at(-1);
    if (ultima && ultima.marca === marcas[i] && marcas[i]) ultima.textos.push(w.texto);
    else partes.push({ marca: marcas[i], textos: [w.texto] });
  });
  return partes
    .map(({ marca, textos }) => (marca === 'tachada' ? `[-${textos.join(' ')}-]` : marca === 'sublinhada' ? `{+${textos.join(' ')}+}` : textos.join(' ')))
    .join(' ');
}

/**
 * Linhas da Revisão com a marca de cada palavra, sobre o port de PDF (abrirPdf, ou páginas montadas nos testes):
 * [{ pagina, texto, marcadas, palavras: [{ texto, marca }] }]. Sem `tudo`, só as linhas com alguma marca.
 */
export function marcasDasPaginas(paginas, { tudo = false } = {}) {
  const saida = [];
  for (const { numero, linhas, imagem } of paginas) {
    if (!linhas.length) continue;
    const img = imagem();
    const daPagina = linhas.flat();
    for (const l of linhas) {
      const marcas = marcar(img, l, daPagina);
      if (tudo || marcas.some(Boolean))
        saida.push({ pagina: numero, texto: formatar(l, marcas), marcadas: marcas.filter(Boolean).length, palavras: l.map((w, i) => ({ texto: w.texto, marca: marcas[i] })) });
    }
  }
  return saida;
}

export const marcasDaRevisao = (pdf, { de = 1, ate, tudo = false } = {}) => marcasDasPaginas(abrirPdf(pdf, { de, ate }), { tudo });

// ---------- seções e auditoria (funções puras, sobre a saída de marcasDaRevisao com tudo: true) ----------

const CABECALHO = /^(Altera|Inclui|inclui|Exclui|Elimina)\b/;
const NOME = /\b([IO]?CPC) (\d+)\b/;

/** Seções do documento de Revisão: { nome: "CPC 04", linhas: [...] }, na ordem em que aparecem. */
export function secoes(linhas) {
  const inicios = linhas.flatMap((l, i) => (/^\d+\.$/.test(l.texto.trim()) && CABECALHO.test(linhas[i + 1]?.texto ?? '') ? [i] : []));
  return inicios.map((i, k) => {
    const cab = linhas.slice(i + 1, i + 7).map((l) => l.texto).join(' ').split(/que passa(?:m)? a vigorar/)[0];
    const m = NOME.exec(cab);
    return { nome: m ? `${m[1]} ${m[2].padStart(2, '0')}` : '?', linhas: linhas.slice(i, inicios[k + 1] ?? linhas.length) };
  });
}

export const nomeDaNorma = (arquivo) => {
  const m = /([IO]?CPC)_(\d+)/.exec(arquivo);
  return m ? `${m[1]} ${m[2].padStart(2, '0')}` : null;
};

// a regra única de palavras do repositório: a auditoria concorda com o verificador de fidelidade sobre o que é
// uma palavra ("1.000,50" é uma; "10%" são duas, "10" e "%")
const palavras = palavrasDe;

/** Palavras da seção, em ordem, cada uma com a marca e a página: [{ w, marca, pagina }]. */
export function palavrasDaSecao(linhas) {
  return linhas.flatMap((l) => (l.palavras ?? []).flatMap((x) => palavras(x.texto).map((w) => ({ w, marca: x.marca, pagina: l.pagina }))));
}

/** Trechos contínuos com a mesma marca: [{ marca, inicio, fim, pagina }] (índices em palavrasDaSecao). */
export function trechos(ps) {
  const out = [];
  ps.forEach((p, i) => {
    const ultimo = out[out.length - 1];
    if (p.marca && ultimo && ultimo.marca === p.marca && ultimo.fim === i) ultimo.fim = i + 1;
    else if (p.marca) out.push({ marca: p.marca, inicio: i, fim: i + 1, pagina: p.pagina });
  });
  return out;
}

const contem = (seq, sub) => {
  outer: for (let i = 0; i + sub.length <= seq.length; i++) {
    for (let k = 0; k < sub.length; k++) if (seq[i + k] !== sub[k]) continue outer;
    return true;
  }
  return false;
};

/**
 * Confere o Markdown da norma contra a seção da Revisão. Devolve [{ tipo: 'falta' | 'em-vigor', pagina, texto }]:
 * 'falta' = trecho sublinhado que não está no texto em vigor (fora de <del>); 'em-vigor' = trecho tachado de 4+
 * palavras que continua no texto em vigor no mesmo contexto (até 3 palavras do texto antigo de cada lado), para
 * não confundir com o mesmo título citado em outro item que a Revisão não altera.
 */
// Partes de seq ausentes do texto em vigor. Um trecho sublinhado pode atravessar vários itens novos, e o wiki
// põe entre eles o que o PDF não tem (notas de Revisão, títulos, ordem diferente); por isso o trecho é
// coberto por pedaços contíguos de pelo menos MIN palavras, e só sobra o que nenhum pedaço cobre.
// Pedaço curto não pega frase inteira faltando; pega quando ela some (a frase tem mais de MIN palavras).
export function faltantes(vigente, seq, MIN = 4) {
  const v = ` ${vigente.join(' ')} `, tem = (a, b) => v.includes(` ${seq.slice(a, b).join(' ')} `);
  if (tem(0, seq.length)) return [];
  const coberto = new Array(seq.length).fill(false);
  for (let i = 0; i < seq.length; ) {
    let j = i;
    while (j < seq.length && tem(i, j + 1)) j++;
    if (j - i >= Math.min(MIN, seq.length)) { coberto.fill(true, i, j); i = j; } else i++;
  }
  // sobra curta (< MIN) que existe sozinha no texto: pedaço partido pelo layout (coluna de tabela, "nº")
  const fora = [];
  for (let i = 0; i < seq.length; ) {
    if (coberto[i]) { i++; continue; }
    let j = i;
    while (j < seq.length && !coberto[j]) j++;
    // rótulos de itens seguidos no documento ("73B 73C texto…") não formam sequência no wiki, mas cada um existe
    const soltas = j - i < MIN && seq.slice(i, j).every((w) => v.includes(` ${w} `));
    if (j - i >= MIN || !(tem(i, j) || soltas)) fora.push(seq.slice(i, j));
    i = j;
  }
  return fora;
}

// Item que entrou ou mudou (linha com a nota "(Alterado/Incluído pela Revisão …)") termina em pontuação: a leitura
// automática perde o ponto, a vírgula ou o parêntese que o documento tacha junto com o texto antigo. Sem PDF: só olha
// a norma. Isentos: referências ("- CPC 51 - …"), tachados e fim em "; e" / "; ou".
const NOTA_FIM = /\s*\((?:Alterad|Incluíd|Eliminad)[oa]s? pela Revisão[^()]*\)\s*$/;
export function semPontuacaoFinal(markdown) {
  const out = [];
  markdown.split('\n').forEach((l, i) => {
    if (!NOTA_FIM.test(l) || /^\s*(?:- )?<del>/.test(l)) return;
    const t = l.replace(NOTA_FIM, '').trimEnd();
    if (/(?:[.;:,)”"\]]|[;,] (?:e|ou))$/.test(t) || /^\s*- (?:Pronunciamento|Interpretação|CPC|ICPC|OCPC)\b/.test(t) || /^#|^\|/.test(t)) return;
    out.push({ tipo: 'pontuação', linha: i + 1, texto: t.slice(-60) });
  });
  return out;
}

export function auditar(secao, markdown, { data = '10 de outubro' } = {}) {
  // fora do texto em vigor: o que está em <del> e as notas de Revisão que o wiki acrescenta ao fim de cada item
  const NOTA = /\((?:Alterad|Incluíd|Eliminad)[oa]s? pela Revisão[^()]*(?:\([^)]*\)[^()]*)*\)/g;
  const vigente = palavras(markdown.replace(/<del>[\s\S]*?<\/del>/g, ' ').replace(NOTA, ' ').replace(/<[^>]+>/g, ' '));
  const dataP = palavras(data);
  const troca = (seq) => seq.flatMap((w) => (w === 'xxxxx' ? dataP : [w]));
  const ps = palavrasDaSecao(secao.linhas);
  const antigo = ps.map((p, i) => ({ ...p, i })).filter((p) => p.marca !== 'sublinhada');
  const achados = [];
  for (const t of trechos(ps)) {
    const seq = troca(ps.slice(t.inicio, t.fim).map((p) => p.w));
    if (t.marca === 'sublinhada') {
      for (const f of faltantes(vigente, seq)) {
        // "NN Não utilizado": número que uma Revisão reservou e que outra Revisão depois ocupou (ex.: CPC 03, item 64:
        // a Revisão 29 o reservou e a 28 o preencheu). Se a norma tem hoje um item NN com outro texto, não falta nada.
        const m = f.join(' ').match(/^(\w+) n[aã]o utilizado$/);
        if (m && new RegExp(`^${m[1]}\\.\\s(?!N[aã]o utilizado)`, 'mi').test(markdown.replace(/<del>[\s\S]*?<\/del>/g, ' '))) continue;
        achados.push({ tipo: 'falta', pagina: t.pagina, texto: f.join(' ') });
      }
    }
    if (t.marca === 'tachada' && seq.length >= 4) {
      const a = antigo.findIndex((p) => p.i === t.inicio), b = antigo.findIndex((p) => p.i === t.fim - 1);
      const janela = troca(antigo.slice(Math.max(0, a - 3), b + 4).map((p) => p.w));
      if (contem(vigente, janela)) achados.push({ tipo: 'em-vigor', pagina: t.pagina, texto: seq.join(' ') });
    }
  }
  return [...achados, ...semPontuacaoFinal(markdown)];
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const argv = process.argv.slice(2);
  const valor = (f) => (argv.includes(f) ? argv[argv.indexOf(f) + 1] : null);
  const pdf = argv.find((a, i) => !a.startsWith('--') && !['--paginas', '--secao', '--auditar', '--data'].includes(argv[i - 1]));
  if (!pdf || !existsSync(pdf)) {
    console.error('Uso: node marcas-revisao.mjs <revisao.pdf> [--paginas 2-10] [--tudo]');
    process.exit(2);
  }
  const faixa = argv.includes('--paginas') ? argv[argv.indexOf('--paginas') + 1].split('-').map(Number) : [];
  const norma = valor('--auditar');
  const alvo = valor('--secao') ?? (norma && nomeDaNorma(norma));
  if (alvo) {
    const todas = secoes(marcasDaRevisao(pdf, { tudo: true }));
    const nome = alvo.replace(/(\d+)$/, (n) => n.padStart(2, '0'));
    const secao = todas.find((x) => x.nome === nome);
    if (!secao) {
      console.error(`Seção de ${nome} não encontrada. Seções: ${todas.map((x) => x.nome).join(', ')}`);
      process.exit(2);
    }
    if (norma) {
      const achados = auditar(secao, readFileSync(norma, 'utf8'), { data: valor('--data') ?? undefined });
      for (const a of achados)
        console.log(a.tipo === 'pontuação' ? `linha ${a.linha}  SEM PONTUAÇÃO no fim (confira a imagem da página): …${a.texto}` : `p.${a.pagina}  ${a.tipo === 'falta' ? 'FALTA no texto em vigor' : 'TACHADO ainda em vigor'}: ${a.texto}`);
      console.log(achados.length ? `\n${achados.length} problema(s) em ${nome}.` : `${nome}: todo sublinhado está no texto em vigor e nenhum tachado ficou em vigor.`);
      process.exit(achados.length ? 1 : 0);
    }
    for (const l of secao.linhas) if (argv.includes('--tudo') || l.marcadas) console.log(`p.${l.pagina}  ${l.texto}`);
    process.exit(0);
  }
  const linhas = marcasDaRevisao(pdf, { de: faixa[0] ?? 1, ate: faixa[1] ?? faixa[0], tudo: argv.includes('--tudo') });
  for (const l of linhas) console.log(`p.${l.pagina}  ${l.texto}`);
  console.log(`\n${linhas.filter((l) => l.marcadas).length} linha(s) com marca. [-tachado-] sai, {+sublinhado+} entra.`);
}
