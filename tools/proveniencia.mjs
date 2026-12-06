// Proveniência do PDF (ticket 09): de onde veio o PDF contra o qual uma norma foi conferida, e se ele
// mudou desde então. Funções puras, exceto hashDoArquivo. Quem grava no controle é o estado editorial
// do repositório (repo.mjs → ESTADO.registrarConferencia).
//
// O registro mora em controle/revisoes.json do repositório, chave `proveniencia`:
//   { arquivo, sha256, conferido_em: "AAAA-MM-DD", revisao, sem_explicacao: n }   ou   "sem fonte"

import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { SEM_FONTE } from './repo.mjs';

export { SEM_FONTE };

export const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');
export const hashDoArquivo = (caminho) => sha256(readFileSync(caminho));

/** Data local em AAAA-MM-DD. */
export const hojeIso = (agora = new Date()) =>
  `${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, '0')}-${String(agora.getDate()).padStart(2, '0')}`;

/**
 * Rótulo de revisão da norma: o rodapé que o PDF repete em todas as páginas (ex.: "CPC_02(R2)_rev_27"),
 * que o verificador já detecta e descarta. Sem rodapé repetido, usa o nome do arquivo.
 */
export function rotuloDeRevisao(resultado, nomeDoArquivo) {
  const candidatos = (resultado?.ignorados ?? []).filter((c) => /[A-Za-z]/.test(c.linha) && /\d/.test(c.linha));
  candidatos.sort((a, b) => b.vezes - a.vezes);
  return candidatos[0]?.linha ?? nomeDoArquivo.replace(/\.pdf$/i, '');
}

/** Monta o registro de uma conferência. */
export function montarProveniencia({ arquivo, hash, resultado, data, tachados = 0 }) {
  return {
    arquivo,
    sha256: hash,
    conferido_em: data,
    revisao: rotuloDeRevisao(resultado, arquivo.split('/').pop()),
    sem_explicacao: resultado.semExplicacao.length,
    tachados_a_conferir: tachados, // linhas em que o risco do PDF e os <del> discordam (conferir-tachados)
  };
}

/**
 * Compara o PDF de agora com o registrado:
 * 'sem-registro' | 'sem-fonte' (registrado sem PDF) | 'igual' | 'diferente'.
 */
export function situacaoDoHash(registro, hashAtual) {
  if (registro === undefined) return 'sem-registro';
  if (registro === SEM_FONTE) return 'sem-fonte';
  return registro.sha256 === hashAtual ? 'igual' : 'diferente';
}

/** Aviso em texto quando o PDF mudou (ou não havia PDF e agora há); null quando não há o que avisar. */
export function avisoDeHash(registro, hashAtual) {
  const s = situacaoDoHash(registro, hashAtual);
  if (s === 'diferente')
    return `! O PDF mudou desde a conferência de ${registro.conferido_em} (${registro.revisao}): hash registrado ${registro.sha256.slice(0, 12)}…, atual ${hashAtual.slice(0, 12)}…. Confira de novo e registre.`;
  if (s === 'sem-fonte') return '! A norma está registrada como "sem fonte", mas agora há PDF: confira e registre.';
  return null;
}

/** Divergências aceitas de uma norma (lista vazia se não houver). */
export const aceitasDe = (estado, caminhoNorma) => estado?.divergencias_aceitas?.[caminhoNorma] ?? [];
