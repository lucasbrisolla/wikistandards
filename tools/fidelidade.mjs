// Núcleo do verificador de fidelidade: compara o texto de um PDF (por página) com o Markdown de uma
// norma e diz, página a página, o que divergiu. Função pura: não lê arquivos nem chama o poppler.
//
// Só palavras contam (regra única do repositório). O que é explicado, e por quê:
//   - cabeçalhos e rodapés de página (linhas que se repetem nas páginas) e o número da página
//     são descartados antes da comparação: não fazem parte do texto da norma;
//   - o bloco "Termos de uso" / "Notice" é removido de propósito pela edição editorial; aparece
//     como divergência EXPLICADA, não como perda.
// Todo o resto é divergência sem explicação, para uma pessoa decidir.

import { compararPalavrasEscalando, LIMITES_DE_DIFERENCAS, palavrasDe } from './repo.mjs';

const MIN_PALAVRAS_DO_BLOCO = 30;

/** Linhas de borda (2 primeiras e 3 últimas com texto): onde ficam cabeçalho, rodapé e número da página. */
function bordasDe(linhas) {
  const comTexto = linhas.map((l, i) => (l.trim() ? i : -1)).filter((i) => i >= 0);
  return new Set([...comTexto.slice(0, 2), ...comTexto.slice(-3)]);
}

/**
 * Remove de cada página o rodapé/cabeçalho repetido e o número da página. Rodapé é a linha que aparece
 * em pelo menos metade das páginas, na maioria delas NA BORDA; aí ela sai de qualquer posição (o pdftotext às vezes põe o
 * rodapé no meio da página). Uma linha que se repete só no meio da página é texto da norma ("(a)" de
 * alínea, no CPC 51).
 */
export function limparPaginas(paginas) {
  const total = paginas.length;
  // norma longa pode ter dois rodapés (corpo e anexo), cada um em menos da metade das páginas
  const minimo = total >= 12 ? Math.ceil(total / 3) : Math.max(3, Math.ceil(total / 2));
  const aparicoes = new Map();
  const naBorda = new Map();
  for (const pagina of paginas) {
    const linhas = pagina.split('\n');
    const bordas = bordasDe(linhas);
    const vistas = new Map();
    linhas.forEach((l, i) => {
      const limpa = l.trim();
      if (limpa) vistas.set(limpa, (vistas.get(limpa) ?? false) || bordas.has(i));
    });
    for (const [linha, borda] of vistas) {
      aparicoes.set(linha, (aparicoes.get(linha) ?? 0) + 1);
      if (borda) naBorda.set(linha, (naBorda.get(linha) ?? 0) + 1);
    }
  }
  // repetida em metade das páginas ou mais, e na borda na maioria delas
  const repetidas = new Set(
    [...aparicoes].filter(([linha, n]) => n >= minimo && linha.length <= 100 && (naBorda.get(linha) ?? 0) * 2 > n).map(([linha]) => linha),
  );

  return paginas.map((texto, indice) => {
    const numero = indice + 1;
    const removidas = [];
    // o número da página também só é descartado na borda: no meio da página, "1" é texto da norma
    // (ex.: o item 1 num índice da página 1)
    const linhas = texto.split('\n');
    const bordas = bordasDe(linhas);
    const mantidas = linhas.filter((linha, i) => {
      const limpa = linha.trim();
      const descartar = repetidas.has(limpa) || (limpa === String(numero) && bordas.has(i));
      if (descartar && limpa) removidas.push(limpa);
      return !descartar;
    });
    return { numero, texto: mantidas.join('\n'), removidas };
  });
}

function comecaCom(palavras, prefixo) {
  return prefixo.every((p, i) => palavras[i] === p);
}

/** O trecho só existe no PDF e é o bloco de termos de uso / notice que a edição remove de propósito. */
function ehBlocoRemovidoDeProposito(d) {
  return (
    d.tipo === 'removido' &&
    d.antes.length >= MIN_PALAVRAS_DO_BLOCO &&
    (comecaCom(d.antes, ['termos', 'de', 'uso']) || d.antes[0] === 'notice')
  );
}

/**
 * Dá um nome a cada divergência e decide se ela é explicada e se há reparo.
 *
 * classes (de `semExplicacao`):
 *   palavra-partida  o Markdown partiu uma palavra que o PDF tem inteira ("control ada" × "controlada").
 *                    Reparo SEGURO: o próprio PDF prova a forma correta. Quando só dá para suspeitar
 *                    (a forma junta existe no PDF, mas a divergência não a pareia), fica só sinalizada.
 *   palavras-unidas  o Markdown juntou o que o PDF separa; pode ser conserto ou erro: só sinalizada.
 *   alinea           só letras soltas ("c" × "a"): possível letra de alínea diferente do PDF.
 *   troca            palavra trocada por outra ("contabilizados" × "contabilizadas").
 *   so-no-pdf / so-no-markdown  texto que existe só de um lado.
 */
/** "1.32" é "1.320" sem os zeros do fim (e "2.3" é "2.300"). */
export function numeroTruncado(noPdf, noMd) {
  return /^\d{1,3}\.\d{3}$/.test(noPdf) && /^\d{1,3}\.\d{1,2}$/.test(noMd) && noPdf.startsWith(noMd) && /^0+$/.test(noPdf.slice(noMd.length));
}

function classificar(d, vocabulario) {
  if (ehBlocoRemovidoDeProposito(d)) {
    return { classe: 'bloco-removido-de-proposito', explicada: true, motivo: 'bloco "Termos de uso"/"Notice" removido de propósito', reparo: null };
  }

  const juntar = (palavras) => palavras.join('');
  const soLetras = [...d.antes, ...d.depois].length > 0 && [...d.antes, ...d.depois].every((p) => /^[a-z]$/.test(p));

  // número de milhar truncado pela extração: o PDF tem "1.320", o Markdown "1.32" (zeros do fim perdidos)
  if (d.tipo === 'trocado' && d.antes.length === 1 && d.depois.length === 1 && numeroTruncado(d.antes[0], d.depois[0])) {
    return { classe: 'numero-truncado', explicada: false, motivo: null, reparo: { de: d.depois[0], para: d.antes[0], segura: true } };
  }
  if (d.tipo === 'trocado' && d.antes.length === 1 && d.depois.length >= 2 && juntar(d.depois) === d.antes[0]) {
    return { classe: 'palavra-partida', explicada: false, motivo: null, reparo: { de: d.depois.join(' '), para: d.antes[0], segura: true } };
  }
  if (d.tipo === 'trocado' && d.antes.length >= 2 && d.depois.length === 1 && juntar(d.antes) === d.depois[0]) {
    return { classe: 'palavras-unidas', explicada: false, motivo: null, reparo: null };
  }
  if (soLetras) {
    return { classe: 'alinea', explicada: false, motivo: null, reparo: null };
  }
  if (d.tipo === 'adicionado') {
    for (let i = 0; i + 1 < d.depois.length; i += 1) {
      if (vocabulario.has(d.depois[i] + d.depois[i + 1])) {
        return { classe: 'palavra-partida', explicada: false, motivo: null, reparo: { de: `${d.depois[i]} ${d.depois[i + 1]}`, para: d.depois[i] + d.depois[i + 1], segura: false } };
      }
    }
  }
  const classe = { removido: 'so-no-pdf', adicionado: 'so-no-markdown', trocado: 'troca' }[d.tipo];
  return { classe, explicada: false, motivo: null, reparo: null };
}

/** Até quantas palavras grudadas na frente do bloco "Termos de uso"/"Notice" se separam dele. */
const MAX_PREFIXO_DO_BLOCO = 5;

/**
 * Um bloco "Termos de uso"/"Notice" removido às vezes vem com palavras de outro lugar grudadas na frente
 * (ordem de leitura do PDF: "introdução notice …"). Separa essas palavras do bloco, para o bloco ser
 * reconhecido como removido de propósito e as palavras da frente seguirem como divergência própria.
 */
export function separarBlocoDeTermos(d) {
  if (d.tipo !== 'removido') return [d];
  for (let k = 1; k <= MAX_PREFIXO_DO_BLOCO && k < d.antes.length; k++) {
    const resto = d.antes.slice(k);
    if (!ehBlocoRemovidoDeProposito({ tipo: 'removido', antes: resto })) continue;
    return [
      { ...d, antes: d.antes.slice(0, k) },
      { ...d, posicaoAntes: d.posicaoAntes + k, antes: resto },
    ];
  }
  return [d];
}

// ---------- explicações estruturais (a ordem muda, as palavras não) ----------

/** "palavra<sup>1</sup>" vira "palavra1", como o PDF extrai a chamada de nota. */
export function colarSobrescritos(markdown) {
  return markdown.replace(/(\S)<sup>([^<\s]{1,8})<\/sup>/g, '$1$2');
}

/** Faixas [início, fim) de palavras do Markdown ocupadas por cada tabela: <table> HTML ou linhas "| … |". */
export function faixasDeTabelas(markdown) {
  const faixas = [];
  for (const re of [/<table\b[\s\S]*?<\/table>/g, /^(?:\|.*(?:\n|$))+/gm]) {
    let m;
    while ((m = re.exec(markdown))) {
      const inicio = palavrasDe(markdown.slice(0, m.index)).length;
      faixas.push({ inicio, fim: inicio + palavrasDe(m[0]).length });
    }
  }
  return faixas.sort((a, b) => a.inicio - b.inicio);
}

const contagem = (listas) => {
  const c = new Map();
  for (const l of listas) for (const p of l) c.set(p, (c.get(p) ?? 0) + 1);
  return c;
};
const mesmaContagem = (a, b) => a.size === b.size && [...a].every(([p, n]) => b.get(p) === n);

/**
 * Tabela HTML: o PDF lê as células em outra ordem (coluna a coluna, linha quebrada), então a sequência
 * não serve. As divergências que caem dentro da tabela são explicadas se, somadas, os dois lados têm
 * EXATAMENTE as mesmas palavras, com as mesmas contagens. Uma palavra a mais ou a menos: nada se explica.
 */
/** Quantas palavras antes/depois da tabela um trecho só do PDF ainda conta como dela (legenda no meio). */
export const FOLGA_DA_TABELA = 15;
/** Divergência grande demais não entra pela folga (uma comparação truncada não pode ser "explicada" por tabela vizinha). */
export const MAXIMO_NA_FOLGA = 60;

export function explicarTabelas(divergencias, faixas, aceitas = []) {
  explicarPorFaixa(divergencias, faixas, aceitas);
  // tabelas vizinhas que o PDF lê juntas (coluna de uma emendada na outra): a conta fecha somando as duas
  const juntas = [];
  for (let i = 0; i + 1 < faixas.length; i++)
    if (faixas[i + 1].inicio - faixas[i].fim <= FOLGA_DA_TABELA) juntas.push({ inicio: faixas[i].inicio, fim: faixas[i + 1].fim });
  if (juntas.length) explicarPorFaixa(divergencias, juntas, aceitas);
}

function explicarPorFaixa(divergencias, faixas, aceitas) {
  for (const f of faixas) {
    const estrito = (d) => d.posicaoDepois >= f.inicio && d.posicaoDepois + d.depois.length <= f.fim;
    // trecho só do PDF logo antes ou depois da tabela pode ser dela (o PDF lê uma coluna antes da legenda);
    // só entra na conta se a conta estrita não fechar
    const perto = (d) => d.antes.length + d.depois.length <= MAXIMO_NA_FOLGA && d.posicaoDepois >= f.inicio - FOLGA_DA_TABELA && d.posicaoDepois <= f.fim + FOLGA_DA_TABELA;
    const abertas = divergencias.filter((d) => !d.explicada);
    const estritas = abertas.filter(estrito);
    for (const dentro of [estritas, abertas.filter((d) => estrito(d) || perto(d))]) {
      if (!dentro.length) continue;
      const conta = fecharConta(dentro, aceitas);
      if (!conta) continue;
      for (const a of conta.usadas) a.usada = true;
      const comAceitas = conta.usadas.length ? `; aceita: ${conta.usadas.map((a) => a.a.motivo).join('; ')}` : '';
      for (const d of dentro) {
        d.explicada = true;
        d.motivo = `tabela: as mesmas palavras, em outra ordem de leitura${comAceitas}`;
      }
      break;
    }
  }
}

/** Os dois lados das divergências têm as mesmas palavras (com as aceitas como equivalência)? */
function fecharConta(dentro, aceitas) {
  const pdf = contagem(dentro.map((d) => d.antes));
  const md = contagem(dentro.map((d) => d.depois));
  // uma aceita (ex.: "reconheciment o" → "reconhecimento") vale como equivalência dentro da tabela,
  // tantas vezes quantas os dois lados tiverem as palavras dela
  const usadas = [];
  for (const a of aceitas) {
    const de = contagem([a.palavrasPdf]);
    const para = contagem([a.palavrasMd]);
    const vezes = Math.min(...[...de].map(([p, n]) => Math.floor((pdf.get(p) ?? 0) / n)), ...[...para].map(([p, n]) => Math.floor((md.get(p) ?? 0) / n)));
    if (!Number.isFinite(vezes) || vezes < 1) continue;
    for (const [p, n] of de) pdf.set(p, pdf.get(p) - n * vezes);
    for (const [p, n] of para) md.set(p, md.get(p) - n * vezes);
    usadas.push(a);
  }
  const limpar = (c) => new Map([...c].filter(([, n]) => n > 0));
  return mesmaContagem(limpar(pdf), limpar(md)) ? { usadas } : null;
}

/** Até onde um trecho curto (menos de 5 palavras) pode reaparecer e ainda contar como "mudou de lugar". */
export const DISTANCIA_MAXIMA_DE_MOVIDO = 100;
/** Trecho longo (5 palavras ou mais) idêntico reaparecendo tão perto não é coincidência. */
export const DISTANCIA_MAXIMA_DE_MOVIDO_LONGO = 400;
/** Número de item com letra ("b18", "ie4", "bc12a"): quase único no texto, o PDF o lê fora do lugar (margem). */
const NUMERO_DE_ITEM = /^[a-z]{1,2}\d+[a-z]?$/;
const limiteDeDistancia = (palavras) =>
  palavras.length >= 5 || palavras.every((p) => NUMERO_DE_ITEM.test(p)) ? DISTANCIA_MAXIMA_DE_MOVIDO_LONGO : DISTANCIA_MAXIMA_DE_MOVIDO;

/**
 * Trecho que sai de um lugar e reaparece, idêntico e na mesma ordem, perto dali (título reordenado,
 * linha de índice lida fora de ordem, nota de rodapé posta depois do parágrafo): mudou de lugar.
 *
 * O trecho removido pode reaparecer inteiro, em pedaços seguidos ("2 3 4" → "2", "3", "4") ou como parte
 * de um acréscimo maior; neste caso o resto do acréscimo precisa ser explicado por outro trecho movido.
 * Um acréscimo só fica explicado quando TODAS as suas palavras foram atribuídas a trechos movidos.
 */
export function explicarMovidos(divergencias) {
  // uma troca entra dos dois lados: o que saiu do PDF e o que entrou no Markdown; ela só se explica
  // quando os DOIS lados se explicam por movimento
  const abertas = divergencias.filter((d) => !d.explicada && ['removido', 'adicionado', 'trocado'].includes(d.tipo));
  const saidas = abertas.filter((d) => d.antes.length).sort((a, b) => b.antes.length - a.antes.length);
  const entradas = abertas.filter((d) => d.depois.length).sort((a, b) => a.posicaoDepois - b.posicaoDepois);
  const livre = new Map(entradas.map((d) => [d, d.depois.map(() => true)]));
  const motivos = new Map(abertas.map((d) => [d, []]));
  const saiuCasado = new Set();

  for (const sai of saidas) {
    const limite = limiteDeDistancia(sai.antes);
    const perto = entradas.filter((d) => Math.abs(d.posicaoAntes - sai.posicaoAntes) <= limite);
    // palavras livres das entradas próximas, em ordem, marcando onde começa cada trecho livre contínuo
    const fila = [];
    for (const d of perto) {
      d.depois.forEach((p, k) => {
        if (!livre.get(d)[k]) return;
        const continua = fila.length && fila.at(-1).d === d && fila.at(-1).k === k - 1;
        fila.push({ d, k, p, novoTrecho: !continua });
      });
    }
    // casar o trecho removido com palavras livres seguidas; ao pular para outra entrada, ela tem de
    // começar um trecho livre (não se pula palavra no meio de um acréscimo)
    let casado = null;
    for (let i = 0; i < fila.length && !casado; i++) {
      let k = 0;
      for (let j = i; j < fila.length && k < sai.antes.length; j++, k++) {
        if (fila[j].p !== sai.antes[k]) break;
        if (j > i && fila[j].d !== fila[j - 1].d && !fila[j].novoTrecho) break;
        if (j > i && fila[j].d === fila[j - 1].d && fila[j].k !== fila[j - 1].k + 1) break;
        if (k === sai.antes.length - 1) casado = fila.slice(i, j + 1);
      }
    }
    if (!casado) continue;
    const pedacos = [...new Set(casado.map((x) => x.d))];
    const distancia = Math.max(...pedacos.map((d) => Math.abs(d.posicaoAntes - sai.posicaoAntes)));
    const motivo = `mudou de lugar (até ${distancia} palavras${pedacos.length > 1 ? `, em ${pedacos.length} pedaços` : ''}), as mesmas palavras`;
    for (const x of casado) livre.get(x.d)[x.k] = false;
    for (const d of [sai, ...pedacos]) motivos.get(d).push(motivo);
    saiuCasado.add(sai);
  }
  for (const d of abertas) {
    const ladoPdf = !d.antes.length || saiuCasado.has(d);
    const ladoMd = !d.depois.length || !livre.get(d).some(Boolean);
    if (!ladoPdf || !ladoMd) continue;
    d.explicada = true;
    d.motivo = [...new Set(motivos.get(d))].join('; ');
  }
}

/**
 * @param {string[]} paginasPdf texto de cada página do PDF (índice 0 = página 1)
 * @param {string} markdown
 * @param {{ contexto?: number, maxD?: number }} [opcoes]
 */
export function verificarFidelidade(paginasPdf, markdown, { contexto = 6, maxD, aceitas = [] } = {}) {
  const paginas = limparPaginas(paginasPdf);

  // fronteiras de página no fluxo de palavras do PDF
  const fins = [];
  let soma = 0;
  for (const p of paginas) {
    soma += palavrasDe(p.texto).length;
    fins.push(soma);
  }
  const paginaDaPalavra = (posicao) => {
    const i = fins.findIndex((fim) => posicao < fim);
    return i < 0 ? paginas.length : i + 1;
  };

  const textoPdf = paginas.map((p) => p.texto).join('\n');
  const vocabulario = new Set(palavrasDe(textoPdf));
  // chamada de nota sobrescrita ("gerais<sup>1</sup>"): o PDF extrai o número colado à palavra
  const md = colarSobrescritos(markdown);
  const r = compararPalavrasEscalando(textoPdf, md, { contexto, maxD });

  const divergencias = r.diferencas.flatMap(separarBlocoDeTermos).map((d) => ({
    pagina: paginaDaPalavra(d.posicaoAntes),
    tipo: d.tipo,
    posicaoAntes: d.posicaoAntes,
    posicaoDepois: d.posicaoDepois,
    antes: d.antes,
    depois: d.depois,
    contexto: d.contexto,
    ...classificar(d, vocabulario),
  }));

  // divergências aceitas por uma pessoa (controle/revisoes.json): casam pelas palavras exatas dos dois
  // lados, então uma aceita nunca desculpa outra diferença; fora de tabela, cada aceita vale uma vez
  const chave = (pdf, md) => `${pdf.join(' ')}\u0000${md.join(' ')}`;
  const pendentes = aceitas.map((a) => {
    const palavrasPdf = palavrasDe(a.pdf ?? '');
    const palavrasMd = palavrasDe(a.markdown ?? '');
    return { a, palavrasPdf, palavrasMd, chave: chave(palavrasPdf, palavrasMd), usada: false };
  });

  // comparação truncada: a divergência listada é só uma amostra, nada pode ser dado por explicado
  const faixas = r.truncado ? [] : faixasDeTabelas(md);
  explicarTabelas(divergencias, faixas, pendentes);
  if (!r.truncado) explicarMovidos(divergencias);
  // de novo: um trecho movido na borda da tabela (ex.: o número do item seguinte) pode ter impedido a
  // conta da tabela de fechar na primeira passada
  explicarTabelas(divergencias, faixas, pendentes);

  for (const d of divergencias) {
    if (d.explicada) continue;
    const casada = pendentes.find((p) => !p.usada && p.chave === chave(d.antes, d.depois));
    if (!casada) continue;
    casada.usada = true;
    d.explicada = true;
    d.motivo = `aceita: ${casada.a.motivo}`;
  }
  const aceitasSemUso = pendentes.filter((p) => !p.usada).map((p) => p.a);

  const palavrasExplicadas = divergencias.filter((d) => d.explicada).reduce((n, d) => n + d.antes.length, 0);
  const casadas = (r.similaridade * (r.palavrasAntes + r.palavrasDepois)) / 2;
  const totalAjustado = r.palavrasAntes - palavrasExplicadas + r.palavrasDepois;

  const cabecalhos = new Map();
  for (const p of paginas) for (const linha of p.removidas) cabecalhos.set(linha, (cabecalhos.get(linha) ?? 0) + 1);

  return {
    paginas: paginas.length,
    palavrasPdf: r.palavrasAntes,
    palavrasMarkdown: r.palavrasDepois,
    similaridade: r.similaridade,
    similaridadeSemExplicadas: totalAjustado ? (2 * casadas) / totalAjustado : 1,
    truncado: r.truncado,
    maxDUsado: r.maxDUsado,
    palavrasExplicadas,
    divergencias,
    semExplicacao: divergencias.filter((d) => !d.explicada),
    explicadas: divergencias.filter((d) => d.explicada),
    aceitasSemUso,
    ignorados: [...cabecalhos].map(([linha, vezes]) => ({ linha, vezes })).filter((c) => !/^\d+$/.test(c.linha)),
  };
}

// ---------- relatório em texto ----------

const NOME_DA_CLASSE = {
  'palavra-partida': 'palavra partida',
  'numero-truncado': 'número truncado',
  'palavras-unidas': 'palavras unidas',
  alinea: 'alínea?',
  troca: 'trocado',
  'so-no-pdf': 'só no PDF',
  'so-no-markdown': 'só no Markdown',
};
const pct = (x) => `${(x * 100).toFixed(1).replace('.', ',')}%`;
const milhar = (n) => n.toLocaleString('pt-BR');
const trecho = (palavras, max = 14) => (palavras.length > max ? `${palavras.slice(0, max).join(' ')} … (+${palavras.length - max})` : palavras.join(' '));

/** Contagem por página: [{ pagina, sem, explicadas }], só páginas com alguma divergência, em ordem. */
export function contarPorPagina(resultado) {
  const m = new Map();
  const de = (p) => m.get(p) ?? m.set(p, { pagina: p, sem: 0, explicadas: 0 }).get(p);
  for (const d of resultado.semExplicacao) de(d.pagina).sem++;
  for (const d of resultado.explicadas) de(d.pagina).explicadas++;
  return [...m.values()].sort((a, b) => a.pagina - b.pagina);
}

export function formatarPorPagina(resultado, { nome = '' } = {}) {
  const linhas = [`Divergências por página${nome ? `: ${nome}` : ''} (sem explicação / explicadas)`];
  for (const c of contarPorPagina(resultado)) linhas.push(`  p.${String(c.pagina).padEnd(4)} ${String(c.sem).padStart(3)} / ${c.explicadas}`);
  linhas.push(`  total ${resultado.semExplicacao.length} / ${resultado.explicadas.length}`);
  return linhas.join('\n');
}

// pagina: só as divergências dessa página (o cabeçalho continua o da norma inteira)
export function formatarRelatorio(resultado, { nome = '', pagina } = {}) {
  if (pagina != null) {
    const naPagina = (d) => d.pagina === pagina;
    resultado = { ...resultado, explicadas: resultado.explicadas.filter(naPagina), semExplicacao: resultado.semExplicacao.filter(naPagina) };
    nome = `${nome} p.${pagina}`.trim();
  }
  const linhas = [];
  linhas.push(`Verificação de fidelidade${nome ? `: ${nome}` : ''} (somente leitura)`);
  linhas.push(
    `  ${resultado.paginas} páginas | palavras: ${milhar(resultado.palavrasPdf)} no PDF, ${milhar(resultado.palavrasMarkdown)} no Markdown`,
  );
  linhas.push(
    `  similaridade: ${pct(resultado.similaridade)} (${pct(resultado.similaridadeSemExplicadas)} descontando os trechos explicados)`,
  );
  if (resultado.truncado) linhas.push(`  ! comparação truncada mesmo com o limite de diferenças em ${milhar(resultado.maxDUsado)}: os textos são diferentes demais para listar tudo (MAX_D=<n> tenta um limite maior)`);
  else if (resultado.maxDUsado > LIMITES_DE_DIFERENCAS[0]) linhas.push(`  (norma grande: o limite de diferenças subiu de ${milhar(LIMITES_DE_DIFERENCAS[0])} para ${milhar(resultado.maxDUsado)} para alinhar o texto)`);
  if (resultado.ignorados.length) {
    linhas.push(`  ignorados em cada página: ${resultado.ignorados.map((c) => `"${c.linha}" (${c.vezes}×)`).join(', ')} e o número da página`);
  }

  linhas.push('');
  linhas.push(`Explicadas: ${resultado.explicadas.length} (${milhar(resultado.palavrasExplicadas)} palavras)`);
  for (const d of resultado.explicadas) {
    const lado = d.antes.length ? `PDF "${trecho(d.antes, 8)}"` : `MD "${trecho(d.depois, 8)}"`;
    linhas.push(`  p.${d.pagina}  ${lado}: ${d.motivo}`);
  }

  if (resultado.aceitasSemUso?.length) {
    linhas.push('');
    linhas.push(`! Aceitas que não casaram com nenhuma divergência (texto mudou? remover do registro): ${resultado.aceitasSemUso.length}`);
    for (const a of resultado.aceitasSemUso) linhas.push(`  PDF "${a.pdf}" → MD "${a.markdown}" (${a.motivo})`);
  }

  linhas.push('');
  linhas.push(`Sem explicação: ${resultado.semExplicacao.length}`);
  for (const d of resultado.semExplicacao) {
    const depois = d.depois.length ? ` → ${trecho(d.depois)}` : '';
    // o trecho como está no PDF e como está no Markdown, com as mesmas palavras em volta
    const em = (palavras) => `…${[...d.contexto.antes, `[${palavras.join(' ')}]`, ...d.contexto.depois].join(' ')}…`;
    linhas.push(`  p.${String(d.pagina).padEnd(3)} ${NOME_DA_CLASSE[d.classe].padEnd(16)} ${trecho(d.antes)}${depois}`);
    linhas.push(`         PDF: ${em(d.antes.slice(0, 12))}`);
    linhas.push(`         MD:  ${em(d.depois.slice(0, 12))}`);
    if (d.reparo) {
      linhas.push(
        d.reparo.segura
          ? `         reparo seguro (o PDF tem a forma correta): "${d.reparo.de}" → "${d.reparo.para}"`
          : `         só sinalizada (a forma junta existe no PDF, mas não está pareada aqui): "${d.reparo.de}" → "${d.reparo.para}"?`,
      );
    }
  }
  return linhas.join('\n');
}
