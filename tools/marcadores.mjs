// Classificação dos marcadores `<!-- image -->` de uma norma: logo do cabeçalho (ruído que pode sair)
// ou figura real (que precisa ficar, e ser resolvida). Função pura; quem lê o PDF é o adaptador.
//
// Como decide:
//   1. Cada marcador cai numa página do PDF: a página da primeira palavra que vem depois dele,
//      obtida do alinhamento de palavras entre o texto do PDF e o Markdown (o mesmo do verificador).
//   2. O logo é a imagem cujo tamanho se repete na maioria das páginas.
//   3. Marcadores e imagens são casados EM ORDEM, aceitando um marcador uma página adiantado ou
//      atrasado (o conversor às vezes junta o logo de duas páginas na mesma fronteira). O casamento
//      escolhido é o que casa mais marcadores; no empate, o que casa mais figuras.
//   4. Marcador casado com imagem de logo é LOGO; com imagem única, é FIGURA. Marcador sem imagem
//      correspondente, ou com a comparação truncada, é INCERTO. Figura e incerto sempre permanecem:
//      errar mantendo é seguro; errar removendo perderia uma figura.

import { limparPaginas } from './fidelidade.mjs';
import { compararPalavrasEscalando, palavrasDe } from './repo.mjs';

const MARCADOR = '<!-- image -->';
const TOLERANCIA_DE_PAGINAS = 1;

/** Linhas que são só um marcador de imagem, com quantas palavras vêm antes de cada uma. */
export function localizarMarcadores(markdown) {
  const marcadores = [];
  let palavras = 0;
  markdown.split('\n').forEach((linha, indice) => {
    if (linha.trim() === MARCADOR) marcadores.push({ linha: indice + 1, palavrasAntes: palavras });
    else palavras += palavrasDe(linha).length;
  });
  return marcadores;
}

/**
 * Casa marcadores com imagens, em ordem, maximizando (1) quantos casam e (2) quantos casam com figura.
 * @returns {Map<number, number>} índice do marcador -> índice da imagem
 */
function casar(marcadores, imagens, ehLogo) {
  const m = marcadores.length;
  const n = imagens.length;
  const serve = (i, j) => marcadores[i].pagina !== null && Math.abs(marcadores[i].pagina - imagens[j].pagina) <= TOLERANCIA_DE_PAGINAS;
  const valor = (j) => 1000 + (ehLogo(imagens[j]) ? 0 : 1);

  const tabela = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 1; i <= m; i += 1) {
    for (let j = 1; j <= n; j += 1) {
      tabela[i][j] = Math.max(tabela[i - 1][j], tabela[i][j - 1], serve(i - 1, j - 1) ? tabela[i - 1][j - 1] + valor(j - 1) : 0);
    }
  }

  const pares = new Map();
  let i = m;
  let j = n;
  while (i > 0 && j > 0) {
    if (serve(i - 1, j - 1) && tabela[i][j] === tabela[i - 1][j - 1] + valor(j - 1)) {
      pares.set(i - 1, j - 1);
      i -= 1;
      j -= 1;
    } else if (tabela[i - 1][j] >= tabela[i][j - 1]) {
      i -= 1;
    } else {
      j -= 1;
    }
  }
  return pares;
}

/**
 * @param {string[]} paginasPdf texto de cada página do PDF
 * @param {string} markdown
 * @param {Array<{ pagina: number, largura: number, altura: number }>} imagens imagens do PDF, em ordem
 * @param {{ maxD?: number }} [opcoes]
 */
export function classificarMarcadores(paginasPdf, markdown, imagensDoPdf, { maxD } = {}) {
  // o casamento é em ordem: as imagens precisam estar por página (a ordem dentro da página é a do PDF)
  const imagens = [...imagensDoPdf].sort((a, b) => a.pagina - b.pagina);
  const paginas = limparPaginas(paginasPdf);
  const totalDePaginas = paginas.length;

  const fins = [];
  let soma = 0;
  for (const p of paginas) {
    soma += palavrasDe(p.texto).length;
    fins.push(soma);
  }
  const paginaDaPalavra = (posicao) => {
    const i = fins.findIndex((fim) => posicao < fim);
    return i < 0 ? totalDePaginas : i + 1;
  };

  const alinhamento = compararPalavrasEscalando(paginas.map((p) => p.texto).join('\n'), markdown, { maxD, contexto: 0 });

  // posição de uma palavra do Markdown no fluxo de palavras do PDF
  const posicaoNoPdf = (j) => {
    let desvio = 0;
    for (const d of alinhamento.diferencas) {
      if (j < d.posicaoDepois) break;
      if (j < d.posicaoDepois + d.depois.length) return d.posicaoAntes;
      desvio = d.posicaoAntes + d.antes.length - (d.posicaoDepois + d.depois.length);
    }
    return j + desvio;
  };

  // assinatura do logo: tamanho de imagem que aparece em muitas páginas
  const tamanho = (im) => `${im.largura}x${im.altura}`;
  const paginasDoTamanho = new Map();
  for (const im of imagens) paginasDoTamanho.set(tamanho(im), (paginasDoTamanho.get(tamanho(im)) ?? new Set()).add(im.pagina));
  const minimoDePaginas = Math.max(3, Math.ceil(totalDePaginas / 2));
  const tamanhosDeLogo = new Map([...paginasDoTamanho].filter(([, ps]) => ps.size >= minimoDePaginas).map(([k, ps]) => [k, ps.size]));
  const ehLogo = (im) => tamanhosDeLogo.has(tamanho(im));

  const marcadores = localizarMarcadores(markdown).map((m) => ({
    linha: m.linha,
    pagina: alinhamento.truncado ? null : paginaDaPalavra(posicaoNoPdf(m.palavrasAntes)),
    classe: 'incerta',
    motivo: alinhamento.truncado ? 'comparação truncada: o texto do PDF e o Markdown diferem demais para saber a página' : 'nenhuma imagem do PDF corresponde a este marcador (nas páginas vizinhas)',
    imagem: null,
  }));

  const pares = casar(marcadores, imagens, ehLogo);
  const imagensCasadas = new Set(pares.values());

  for (const [i, j] of pares) {
    const im = imagens[j];
    marcadores[i].imagem = tamanho(im);
    if (ehLogo(im)) {
      marcadores[i].classe = 'logo';
      marcadores[i].motivo = `imagem ${tamanho(im)} repetida em ${tamanhosDeLogo.get(tamanho(im))} páginas`;
    } else {
      marcadores[i].classe = 'figura';
      marcadores[i].motivo = `imagem ${tamanho(im)} única no PDF`;
      marcadores[i].paginaDaImagem = im.pagina;
    }
  }

  // figuras do PDF que ficaram sem marcador no Markdown: perda silenciosa
  const figurasSemMarcador = imagens
    .map((im, j) => ({ im, j }))
    .filter(({ im, j }) => !ehLogo(im) && !imagensCasadas.has(j) && !alinhamento.truncado)
    .map(({ im }) => ({ pagina: im.pagina, tamanho: tamanho(im) }));

  return {
    marcadores,
    logos: marcadores.filter((m) => m.classe === 'logo'),
    figuras: marcadores.filter((m) => m.classe === 'figura'),
    incertas: marcadores.filter((m) => m.classe === 'incerta'),
    figurasSemMarcador,
    tamanhosDeLogo: [...tamanhosDeLogo].map(([t, vezes]) => ({ tamanho: t, paginas: vezes })),
    comparacaoTruncada: alinhamento.truncado,
  };
}

/** Resumo em texto do que a classificação concluiu e do que o normalizador faria. */
export function formatarPlano(plano, { nome = '', gravar = false } = {}) {
  const linhas = [];
  linhas.push(`Marcadores de imagem${nome ? `: ${nome}` : ''}${gravar ? '' : ' (nada será gravado sem --gravar)'}`);
  linhas.push(`  ${plano.marcadores.length} marcador(es) no Markdown`);
  for (const l of plano.tamanhosDeLogo) linhas.push(`  logo do cabeçalho no PDF: imagem ${l.tamanho}, repetida em ${l.paginas} páginas`);
  linhas.push(`  logos: ${plano.logos.length} (${gravar ? 'removidos' : 'seriam removidos'}) | figuras: ${plano.figuras.length} (permanecem) | incertos: ${plano.incertas.length} (permanecem)`);

  for (const f of plano.figuras) linhas.push(`  figura   linha ${f.linha}, página ${f.paginaDaImagem} (${f.imagem})`);
  for (const i of plano.incertas) linhas.push(`  incerto  linha ${i.linha}${i.pagina ? `, página ${i.pagina}` : ''}: ${i.motivo}`);
  for (const s of plano.figurasSemMarcador) {
    linhas.push(`  ! o PDF tem uma figura na página ${s.pagina} (${s.tamanho}) sem marcador no Markdown: pode ter se perdido`);
  }
  return linhas.join('\n');
}
