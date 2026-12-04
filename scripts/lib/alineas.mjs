// Alíneas das normas ("(a)", "(b1)", romanas "(ii)"): os defeitos de estrutura ligados a elas, cada um com as
// duas metades juntas, achar (o lint) e consertar (o passo de estrutura das ferramentas locais). O lint e o
// conserto usam a mesma classificação de cada linha, então o que um acusa é o que o outro resolve.

import { ehRotuloDeLetra } from './itens.mjs';

const ROMANO = /^(i|ii|iii|iv|v|vi|vii|viii|ix|x)$/;
const ALINEA = /^(\d+\.\s+|- |\s+- )\(([a-z]+)(\d*)\) (.*)$/;
const NUMERADA = /^\d+\.\s+\([a-z]+\d*\) /;
// título, tabela e item ("12. Texto", "B3. Texto") recomeçam a contagem das alíneas
const recomeca = (l) => /^(#|\|)/.test(l) || /^\d+[A-Z]*\. (?!\()/.test(l) || ehRotuloDeLetra(l);

/**
 * Classifica cada linha: null, ou { prefixo, letra, digitos, resto, romana }. "(i)" é romana, salvo logo depois
 * de "(h)" (e "(v)" depois de "(u)", "(x)" depois de "(w)"), quando é a letra seguinte; "(b1)" nunca é romana.
 */
function classificar(linhas) {
  let ultima = '';
  return linhas.map((l) => {
    if (recomeca(l)) {
      ultima = '';
      return null;
    }
    const m = ALINEA.exec(l);
    if (!m) return null;
    const [, prefixo, letra, digitos, resto] = m;
    // romana já recuada é subalínea de verdade: não é a letra seguinte, nem conta como "última" letra
    const recuada = prefixo.startsWith(' ');
    const romana = !digitos && ROMANO.test(letra) && (recuada || !((letra === 'i' && ultima === 'h') || (letra === 'v' && ultima === 'u') || (letra === 'x' && ultima === 'w')));
    if (!romana && !digitos) ultima = letra;
    return { prefixo, letra, digitos, resto, romana };
  });
}

const comoAlinea = (c) => `${c.romana ? '  - ' : '- '}(${c.letra}${c.digitos}) ${c.resto}`;

/** Defeito "alínea numerada pelo conversor" ("3. (a)" no lugar de "- (a)"). */
export const alineaNumerada = {
  achar: (linhas) => linhas.flatMap((l, i) => (NUMERADA.test(l) ? [i] : [])),
  /** Só as linhas acusadas mudam; a romana recua sob a alínea de letra. */
  consertar(linhas) {
    const c = classificar(linhas);
    return linhas.map((l, i) => (NUMERADA.test(l) && c[i] ? comoAlinea(c[i]) : l));
  },
};

/**
 * "Romana sem recuo": "- (i)" no nível da alínea de letra, quando é subalínea (no site parece irmã dela).
 */
export const romanaSemRecuo = {
  achar: (linhas) => classificar(linhas).flatMap((c, i) => (c?.romana && c.prefixo === '- ' ? [i] : [])),
  consertar(linhas) {
    const c = classificar(linhas);
    return linhas.map((l, i) => (c[i]?.romana && c[i].prefixo === '- ' ? comoAlinea(c[i]) : l));
  },
};

// alínea emendada: "- (a) …; e (b) …" numa linha só (o conversor juntou a alínea seguinte)
const emenda = (linha) => {
  const m = /^- \(([a-y])\) /.exec(linha);
  if (!m) return null;
  const seguinte = String.fromCharCode(m[1].charCodeAt(0) + 1);
  return new RegExp(`;\\s+(e|ou)\\s+(\\(${seguinte}\\)\\s)`).exec(linha);
};

/** A linha é uma alínea com a seguinte emendada nela? */
export const ehAlineaEmendada = (linha) => emenda(linha) !== null;

/** Defeito "alínea emendada na anterior". */
export const alineaEmendada = {
  achar: (linhas) => linhas.flatMap((l, i) => (ehAlineaEmendada(l) ? [i] : [])),
  /** Separa em linhas próprias: "- (a) …; e" e "- (b) …" (em cadeia, se houver "(c)" emendada em "(b)"). */
  consertar(linhas) {
    return linhas.flatMap(function separar(l) {
      const m = emenda(l);
      if (!m) return [l];
      const corte = m.index + m[0].length - m[2].length;
      return [l.slice(0, corte).trimEnd(), ...separar(`- ${l.slice(corte)}`)];
    });
  },
};
