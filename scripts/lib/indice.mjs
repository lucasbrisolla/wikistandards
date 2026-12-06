// Índice das normas para quem consulta (pessoa ou agente): uma entrada por arquivo, com o estado da revisão,
// as Revisões do CPC incorporadas e a vigência delas. Função pura: quem lê arquivos é scripts/gerar-indice.mjs.

/** Código e título do cabeçalho de uma norma revisada ("CPC 21 (R1) · Demonstração Intermediária"); null se não tem. */
export function cabecalhoDaNorma(texto) {
  const m = texto.match(/<h1 class="standard-title">([^<]*?)\s·\s([^<]*)<\/h1>/);
  return m ? { codigo: m[1].trim(), titulo: m[2].trim() } : null;
}

/** 'concluida' (conferida contra o PDF, sem pendência), 'revisada-com-pendencia' (revisada, mas falha no lint ou diverge do PDF) ou 'bruta' (extração sem revisão). */
export const estadoDaNorma = (a) => (a.concluido ? 'concluida' : a.revisado ? 'revisada-com-pendencia' : 'bruta');

/**
 * @param analises saída de analisarTudo(): { path, familia: { dir, nome }, palavras, revisado, concluido }
 * @param textoDe  caminho -> texto da norma
 * @param revisoesCpc registro de Revisões ({ numero, vigencia, normas: { caminho: 'incorporada' | 'pendente' } })
 */
export function montarIndice(analises, textoDe, revisoesCpc) {
  const normas = analises.map((a) => {
    const texto = textoDe(a.path);
    const cab = cabecalhoDaNorma(texto);
    return {
      arquivo: a.path,
      familia: a.familia.nome,
      codigo: cab?.codigo ?? a.path.split('/').pop().replace(/\.md$/, ''),
      titulo: cab?.titulo ?? null,
      estado: estadoDaNorma(a),
      palavras: a.palavras,
      trechos_revogados: (texto.match(/<del>/g) ?? []).length,
      revisoes_do_cpc: revisoesCpc
        .filter((r) => r.normas[a.path] === 'incorporada')
        .map((r) => ({ numero: r.numero, vigencia: r.vigencia })),
    };
  });
  const familias = [...new Set(analises.map((a) => a.familia.nome))].map((nome) => {
    const g = normas.filter((n) => n.familia === nome);
    return { nome, total: g.length, concluidas: g.filter((n) => n.estado === 'concluida').length };
  });
  return {
    _leia: 'Gerado por scripts/gerar-indice.mjs; não edite à mão. Só estado "concluida" foi conferido contra o PDF; "bruta" é extração sem revisão. Como ler: docs/consulta-por-agentes.md.',
    familias,
    normas,
  };
}
