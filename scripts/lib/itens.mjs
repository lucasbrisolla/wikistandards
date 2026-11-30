// Itens das normas: a gramática dos rótulos ("B24.", "33B.", "6.", "60M") num lugar só, e os defeitos de
// estrutura ligados a item, cada um com as duas metades juntas: achar (o lint) e consertar (o passo de
// estrutura das ferramentas locais). Assim o que o lint acusa é exatamente o que o conserto resolve.

// rótulo de item: de letra ("B24.", "IE3.", "C20BA."), número com letra ("33B.", e "60M" sem ponto, como o PDF
// às vezes escreve) ou só número ("6.")
const ROTULO = String.raw`(?:[A-Z]{1,3}\d+[A-Z]{0,2}\.|\d+[A-Z]+\.?|\d+\.)`;
const ITEM = new RegExp(String.raw`^(?:<del>)?${ROTULO} `);
const ROTULO_DE_LETRA = /^(?:<del>)?[A-Z]{1,3}\d+[A-Z]{0,2}\. /;

/** A linha começa com rótulo de item ("B24. ", "33B. ", "6. ", "60M ", também dentro de <del>)? */
export const ehItem = (linha) => ITEM.test(linha);

/** Rótulo de item de letra ("B24.", "IE3."), que nunca abre lista no Markdown. */
export const ehRotuloDeLetra = (linha) => ROTULO_DE_LETRA.test(linha);

// item que o conversor fez virar lista: só rótulos que não são número puro ("- 5." é lista numerada de verdade)
const EM_LISTA = /^- ((?:<del>)?(?:[A-Z]{1,3}\d+[A-Z]{0,2}\.|\d+[A-Z]+\.?) .*)$/;
// item que virou título: rótulo de letra, ou número com frase que pede continuação ("## 30. Para ilustrar:");
// título numerado de verdade ("## 1. hedge de valor justo…", CPC 14) não conta. Nível 1 é o título da página.
const TITULO = /^#{2,6} (.*)$/;
const tituloDeItem = (resto) => ehRotuloDeLetra(resto) || /^\d+[A-Z]*\. .*:$/.test(resto);

/** Defeito "item como lista ou título": no site aparece com marcador ou entra no sumário lateral. */
export const itemEmLista = {
  achar(linha) {
    if (EM_LISTA.test(linha)) return true;
    const t = TITULO.exec(linha);
    return Boolean(t && tituloDeItem(t[1]));
  },
  /** Tira o marcador de lista ou de título; a separação do parágrafo de cima é do defeito "item colado". */
  consertar(linha) {
    const l = EM_LISTA.exec(linha);
    if (l) return l[1];
    const t = TITULO.exec(linha);
    return t && tituloDeItem(t[1]) ? t[1] : linha;
  },
};

// item colado: o item logo abaixo de outra linha de texto vira o mesmo parágrafo (ou a continuação de uma
// alínea). "B24.", "33B." e "60M" nunca abrem lista no Markdown; "6." abre lista numerada quando a linha de
// cima é "5." ou uma alínea, e aí o site mostra certo. Título, tabela e HTML de tabela já separam.
// tachado colado: o Markdown só deixa lista numerada interromper um parágrafo se começar em 1, então "4. …" logo
// depois de "<del>…</del>" vira continuação dela; e o parágrafo tachado ("<del>4. …") logo depois de alínea vira
// continuação da alínea. Alínea tachada em lista ("<del>- (a) …") não é defeito.
const colaNoTachado = (cima, linha) =>
  (/^<del>.*<\/del>/.test(cima) && /^\d+[A-Z]?\. /.test(linha) && !/^1\. /.test(linha)) || (/^- /.test(cima) && /^<del>\d/.test(linha));

// "<del>6. …" não é lista no Markdown (a linha começa com HTML, é um parágrafo): a exceção vale só para número puro
const SO_NUMERO = /^\d+\. /;
const cola = (cima, linha) =>
  ehItem(linha) &&
  cima.trim() !== '' &&
  !/^(#|\||<\/?t)/.test(cima) &&
  !(SO_NUMERO.test(linha) && /^(\d+\. |\s*- )/.test(cima)) &&
  !colaNoTachado(cima, linha); // esse caso é do defeito tachado-colado

/** Defeito "item colado no parágrafo de cima": sobre a lista de linhas (depende da linha anterior). */
export const itemColado = {
  /** Índices (base 0) dos itens colados na linha de cima. */
  achar: (linhas) => linhas.flatMap((l, i) => (i > 0 && cola(linhas[i - 1], l) ? [i] : [])),
  /** Linha em branco antes de cada item colado. */
  consertar(linhas) {
    const out = [];
    for (const l of linhas) {
      if (out.length && cola(out[out.length - 1], l)) out.push('');
      out.push(l);
    }
    return out;
  },
};

/** Defeito "tachado colado a um item vizinho": sobre a lista de linhas. */
export const tachadoColado = {
  achar: (linhas) => linhas.flatMap((l, i) => (i > 0 && colaNoTachado(linhas[i - 1], l) ? [i] : [])),
  /** Linha em branco entre o tachado e o item vizinho. */
  consertar(linhas) {
    const out = [];
    for (const l of linhas) {
      if (out.length && colaNoTachado(out[out.length - 1], l)) out.push('');
      out.push(l);
    }
    return out;
  },
};
