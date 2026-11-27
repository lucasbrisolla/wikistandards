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

const MARCADOR_DE_IMAGEM = '<!-- image -->';

/**
 * @param {string} texto Markdown de uma norma
 * @param {{ removerLinhas?: Set<number> }} [opcoes]
 *   removerLinhas: números de linha (a partir de 1, do texto original) de marcadores de imagem a
 *   remover. Quem decide quais são logo e quais são figura é quem tem o PDF (ver as ferramentas
 *   locais); o normalizador só executa, e recusa remover qualquer linha que não seja um marcador.
 * @returns {{ texto: string, alteracoes: Array<{ linha: number, antes: string, depois: string | null, tipo?: 'remocao' }> }}
 *   Os números de linha das alterações são sempre os do texto original.
 */
export function normalizar(texto, { removerLinhas = new Set() } = {}) {
  const alteracoes = [];
  const original = texto.split('\n');
  const saida = [];
  let emCodigo = false;

  for (let i = 0; i < original.length; i += 1) {
    const linha = original[i];
    const numero = i + 1;
    const aparada = linha.trim();

    if (removerLinhas.has(numero)) {
      if (aparada !== MARCADOR_DE_IMAGEM) {
        throw new Error(`A linha ${numero} não é um marcador de imagem ("${aparada.slice(0, 40)}"); recusei removê-la.`);
      }
      alteracoes.push({ linha: numero, antes: linha, depois: null, tipo: 'remocao' });
      // some também a linha em branco que segue o marcador, para não sobrar um buraco duplo
      const anteriorEmBranco = saida.length === 0 || saida[saida.length - 1].trim() === '';
      if (anteriorEmBranco && original[i + 1] !== undefined && original[i + 1].trim() === '') i += 1;
      continue;
    }

    if (aparada.startsWith('```') || aparada.startsWith('~~~')) {
      emCodigo = !emCodigo;
      saida.push(linha);
      continue;
    }
    if (emCodigo || aparada.startsWith('|')) {
      saida.push(linha);
      continue;
    }

    const depois = colapsarLinha(linha);
    if (depois !== linha) alteracoes.push({ linha: numero, antes: linha, depois });
    saida.push(depois);
  }

  return { texto: saida.join('\n'), alteracoes };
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
