// Normalizador determinístico das normas: limpa o ruído mecânico da conversão de PDF sem jamais
// alterar uma palavra. Função de texto para texto, sem dependências (Node >= 18).
//
// Hoje faz uma coisa: colapsa espaços duplicados dentro das linhas de texto. Não toca em:
//   - linhas de tabela (começam com "|"): o espaçamento delas alinha colunas;
//   - blocos de código cercados (``` ou ~~~);
//   - a indentação no início da linha (é estrutura de lista) nem os espaços do fim (quebra forçada);
//   - trechos de código em linha (`...`) e marcações HTML (<del>, <div class="...">, <!-- -->).
//
// Garantias, testadas no acervo inteiro: idempotente; mesmo número de linhas; mesma sequência de
// palavras (regra única em palavras.mjs).

import { compararPalavras } from './palavras.mjs';

const PROTEGIDOS = /(`[^`]*`|<[^>]*>)/;

/** Colapsa espaços duplicados numa linha de texto, preservando indentação, final e trechos protegidos. */
function colapsarLinha(linha) {
  const indentacao = linha.match(/^\s*/)[0];
  let resto = linha.slice(indentacao.length);
  const final = resto.match(/ *$/)[0];
  resto = resto.slice(0, resto.length - final.length);

  const limpo = resto
    .split(PROTEGIDOS)
    .map((trecho, i) => (i % 2 === 1 ? trecho : trecho.replace(/ {2,}/g, ' ')))
    .join('');
  return indentacao + limpo + final;
}

/**
 * @param {string} texto Markdown de uma norma
 * @returns {{ texto: string, alteracoes: Array<{ linha: number, antes: string, depois: string }> }}
 */
export function normalizar(texto) {
  const alteracoes = [];
  let emCodigo = false;

  const linhas = texto.split('\n').map((linha, indice) => {
    const aparada = linha.trim();
    if (aparada.startsWith('```') || aparada.startsWith('~~~')) {
      emCodigo = !emCodigo;
      return linha;
    }
    if (emCodigo || aparada.startsWith('|')) return linha;

    const depois = colapsarLinha(linha);
    if (depois !== linha) alteracoes.push({ linha: indice + 1, antes: linha, depois });
    return depois;
  });

  return { texto: linhas.join('\n'), alteracoes };
}

/**
 * Última defesa antes de gravar: se alguma palavra mudou, recusa. Nunca deveria disparar; existe
 * para que um defeito futuro no normalizador não consiga alterar o texto normativo em silêncio.
 */
export function confirmarSemMudarPalavras(original, normalizado) {
  const r = compararPalavras(original, normalizado);
  if (!r.iguais) {
    const d = r.diferencas[0];
    throw new Error(
      `A normalização mudaria palavras (${d.tipo}: "${d.antes.join(' ')}" → "${d.depois.join(' ')}"). Nada foi gravado.`,
    );
  }
}
