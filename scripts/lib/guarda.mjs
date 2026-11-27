// Guarda "nenhuma palavra mudou": compara uma norma antes e depois de uma sessão de edição e reprova
// se qualquer palavra do texto normativo mudou. Edição de formatação (títulos, listas, quebras de
// linha, tags) passa; trocar, tirar ou acrescentar palavra reprova.
//
// Remoções deliberadas, como o bloco "Termos de uso" ou "Notice", podem ser DECLARADAS: uma remoção
// que começa com a frase declarada é permitida. Qualquer outra mudança na mesma norma continua
// reprovando. Função pura; a leitura do git fica no comando.

import { compararPalavras, palavrasDe } from './palavras.mjs';

/**
 * @param {string} antes texto da versão registrada
 * @param {string} depois texto atual
 * @param {{ remocoesDeclaradas?: string[], contexto?: number }} [opcoes]
 *   remocoesDeclaradas: frases que iniciam um bloco cuja remoção é permitida (ex.: "Termos de uso")
 */
export function avaliarGuarda(antes, depois, { remocoesDeclaradas = [], contexto = 5 } = {}) {
  const r = compararPalavras(antes, depois, { contexto });
  const frases = remocoesDeclaradas.map((f) => palavrasDe(f)).filter((p) => p.length);

  const declarada = (d) => d.tipo === 'removido' && frases.some((frase) => frase.every((p, i) => d.antes[i] === p));

  const permitidas = r.diferencas.filter(declarada);
  const reprovadas = r.diferencas.filter((d) => !declarada(d));

  return {
    aprovado: reprovadas.length === 0 && !r.truncado,
    truncado: r.truncado,
    permitidas,
    reprovadas,
  };
}

const NOME = { removido: 'palavra(s) removida(s)', adicionado: 'palavra(s) acrescentada(s)', trocado: 'palavra(s) trocada(s)' };
const trecho = (palavras, max = 12) => (palavras.length > max ? `${palavras.slice(0, max).join(' ')} … (+${palavras.length - max})` : palavras.join(' '));

/** Texto de uma diferença, com o contexto ao redor. */
export function descreverDiferenca(d) {
  const mudanca = d.depois.length ? `${trecho(d.antes)} → ${trecho(d.depois)}` : trecho(d.antes);
  const contexto = `…${d.contexto.antes.join(' ')} [ ] ${d.contexto.depois.join(' ')}…`;
  return `${NOME[d.tipo]}: ${mudanca}\n      ${contexto}`;
}
