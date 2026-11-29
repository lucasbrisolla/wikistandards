// Estado editorial: o único módulo que lê e grava controle/revisoes.json.
//
// Quem precisa mudar o controle pede uma operação com nome; cada operação valida o dado, aplica, ordena no
// formato canônico e grava de uma vez (arquivo temporário + renomear). Dado inválido é recusado com erro e o
// arquivo não muda. Sem dependências: as ferramentas de fora do repositório também usam este módulo.
//
//   const estado = estadoEditorial(raizDoRepositorio);
//   estado.ler()                                  seções com padrões + revisoes_cpc (registro de Revisões)
//   estado.marcarRevisada(norma)
//   estado.registrarTachados(norma, n)            n = 0 tira a norma do mapa
//   estado.aceitarDivergencias(norma, [{ pdf, markdown, motivo }], conferencia?)  com a conferência recalculada,
//                                                 grava aceitas + conferência juntas
//   estado.registrarConferencia(norma, registro)  registro de proveniência do PDF, ou SEM_FONTE; guarda junto
//                                                 a impressão digital do Markdown (texto_conferido)
//   estado.normalizar()                           regrava no formato canônico, sem mudar nada
//   estado.conferenciaVelha(norma)                motivo se a conferência não vale para o texto atual, ou null
//   estado.incorporarRevisao(numero, norma)       "incorporada" no registro de Revisões; recusa conferência velha
//   estado.concluir(norma, { registro, dels }, validar?)  conferência + tachados + revisados numa escrita só,
//                                                 depois de validar o estado como ficaria
// Toda operação devolve o estado novo (sem revisoes_cpc). `norma` é o caminho no site: "normas/CPCs/CPC_02.md".

import { createHash } from 'node:crypto';
import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export const SEM_FONTE = 'sem fonte';

/** Impressão digital de um texto de norma (sha256 do conteúdo inteiro, em UTF-8). */
export const impressaoDoTexto = (texto) => createHash('sha256').update(texto).digest('hex');

// ordem das chaves de topo; "_leia" é o comentário para quem abre o arquivo
// texto_conferido: sha256 do Markdown no momento da conferência com o PDF (o lint compara com o arquivo atual)
const SECOES = ['revisados', 'tachados', 'excecoes_sumario', 'proveniencia', 'divergencias_aceitas', 'texto_conferido'];
const PADRAO = { revisados: [], tachados: {}, excecoes_sumario: {}, proveniencia: {}, divergencias_aceitas: {}, texto_conferido: {} };

const ordemDasNormas = (a, b) => a.localeCompare(b, 'pt', { numeric: true });
const porChave = (mapa) => Object.fromEntries(Object.keys(mapa).sort(ordemDasNormas).map((k) => [k, mapa[k]]));

/**
 * Situação da conferência da norma para o texto dado: null (nunca conferida), 'sem-impressao', 'velha' (o texto
 * mudou depois) ou 'em-dia'. É a única conta de "conferência velha": o lint e o estado usam esta função.
 */
export function situacaoDaConferencia(estado, norma, texto) {
  if (estado.proveniencia?.[norma] === undefined) return null;
  const registrada = estado.texto_conferido?.[norma];
  if (registrada === undefined) return 'sem-impressao';
  return registrada === impressaoDoTexto(texto) ? 'em-dia' : 'velha';
}

/** Problemas de forma de um registro de proveniência (lista vazia = válido). */
export function validarProveniencia(registro) {
  if (registro === SEM_FONTE) return [];
  if (!registro || typeof registro !== 'object' || Array.isArray(registro)) return [`esperado um objeto ou "${SEM_FONTE}"`];
  const p = [];
  if (typeof registro.arquivo !== 'string' || !registro.arquivo.endsWith('.pdf')) p.push('arquivo: caminho do PDF');
  if (!/^[0-9a-f]{64}$/.test(registro.sha256 ?? '')) p.push('sha256: 64 dígitos hexadecimais');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(registro.conferido_em ?? '')) p.push('conferido_em: data AAAA-MM-DD');
  if (typeof registro.revisao !== 'string' || !registro.revisao.trim()) p.push('revisao: rótulo da revisão da norma');
  if (!Number.isInteger(registro.sem_explicacao) || registro.sem_explicacao < 0) p.push('sem_explicacao: inteiro ≥ 0');
  if (!Number.isInteger(registro.tachados_a_conferir) || registro.tachados_a_conferir < 0)
    p.push('tachados_a_conferir: inteiro ≥ 0 (rode conferir-tachados ao registrar)');
  return p;
}

/** Problemas de forma das divergências aceitas de uma norma: cada uma precisa de trecho e motivo. */
export function validarAceitas(lista) {
  if (!Array.isArray(lista)) return ['esperada uma lista'];
  const p = [];
  lista.forEach((a, i) => {
    if (typeof a?.pdf !== 'string' || typeof a?.markdown !== 'string' || !(a.pdf.trim() || a.markdown.trim()))
      p.push(`#${i + 1}: "pdf" e "markdown" (um deles pode ser vazio, não os dois)`);
    if (typeof a?.motivo !== 'string' || !a.motivo.trim()) p.push(`#${i + 1}: falta o "motivo"`);
  });
  return p;
}

/** O estado no formato canônico: chaves de topo em ordem fixa, normas em ordem numérica. */
function canonico(e) {
  const out = {};
  if ('_leia' in e) out._leia = e._leia;
  out.revisados = [...new Set(e.revisados)].sort(ordemDasNormas);
  for (const s of SECOES.slice(1)) out[s] = porChave(e[s]);
  for (const k of Object.keys(e).sort()) if (!(k in out)) out[k] = e[k];
  return out;
}

export function estadoEditorial(raiz) {
  const caminho = join(raiz, 'controle', 'revisoes.json');
  const caminhoRevisoes = join(raiz, 'controle', 'revisoes-do-cpc.json');

  const lerArquivo = () => {
    const e = existsSync(caminho) ? JSON.parse(readFileSync(caminho, 'utf8')) : {};
    return { ...e, ...Object.fromEntries(SECOES.map((s) => [s, e[s] ?? structuredClone(PADRAO[s])])) };
  };

  const gravar = (e) => {
    const c = canonico(e);
    const tmp = `${caminho}.${process.pid}.tmp`;
    writeFileSync(tmp, `${JSON.stringify(c, null, 2)}\n`);
    renameSync(tmp, caminho);
    return c;
  };

  const exigir = (problemas, contexto) => {
    if (problemas.length) throw new Error(`${contexto}: ${problemas.join('; ')}`);
  };
  const exigirNorma = (norma) => {
    if (typeof norma !== 'string' || !norma.startsWith('normas/') || !existsSync(join(raiz, norma)))
      throw new Error(`norma não existe no repositório: ${norma}`);
  };

  // valida a conferência e tira a impressão do Markdown como está agora (quem chama não tem como errá-la);
  // devolve a mudança a aplicar
  const prepararConferencia = (norma, registro) => {
    exigir(validarProveniencia(registro), `conferência de ${norma}`);
    const impressao = impressaoDoTexto(readFileSync(join(raiz, norma), 'utf8'));
    return (e) => {
      e.proveniencia[norma] = registro;
      e.texto_conferido[norma] = impressao;
    };
  };

  const lerRevisoes = () => (existsSync(caminhoRevisoes) ? (JSON.parse(readFileSync(caminhoRevisoes, 'utf8')).revisoes ?? []) : []);
  const exigirTachados = (norma, n) =>
    exigir(Number.isInteger(n) && n >= 0 ? [] : [`esperado inteiro ≥ 0, veio ${JSON.stringify(n)}`], `tachados de ${norma}`);
  const aplicarTachados = (e, norma, n) => {
    if (n) e.tachados[norma] = n;
    else delete e.tachados[norma];
  };

  // lê, aplica a mudança (que valida antes de mexer) e grava
  const operar = (mudar) => {
    const e = lerArquivo();
    mudar(e);
    return gravar(e);
  };

  return {
    ler() {
      const e = lerArquivo();
      return { ...Object.fromEntries(SECOES.map((s) => [s, e[s]])), revisoes_cpc: lerRevisoes() };
    },
    marcarRevisada(norma) {
      exigirNorma(norma);
      return operar((e) => e.revisados.push(norma));
    },
    registrarTachados(norma, n) {
      exigirNorma(norma);
      exigirTachados(norma, n);
      return operar((e) => aplicarTachados(e, norma, n));
    },
    // com `conferencia` (recalculada já contando as novas aceitas), grava as duas coisas na mesma escrita
    aceitarDivergencias(norma, lista, conferencia) {
      exigirNorma(norma);
      exigir(validarAceitas(lista), `divergências aceitas de ${norma}`);
      const conferir = conferencia === undefined ? null : prepararConferencia(norma, conferencia);
      return operar((e) => {
        e.divergencias_aceitas[norma] = [...(e.divergencias_aceitas[norma] ?? []), ...lista];
        conferir?.(e);
      });
    },
    registrarConferencia(norma, registro) {
      exigirNorma(norma);
      return operar(prepararConferencia(norma, registro));
    },
    normalizar() {
      return operar(() => {});
    },
    /**
     * Por que a conferência da norma não vale para o texto atual ("velha" ou "sem impressão"), ou null se está
     * em dia ou se a norma nunca foi conferida.
     */
    conferenciaVelha(norma) {
      const s = situacaoDaConferencia(lerArquivo(), norma, readFileSync(join(raiz, norma), 'utf8'));
      if (s === 'sem-impressao') return `${norma}: conferência sem impressão do Markdown`;
      if (s === 'velha') return `${norma}: conferência velha (o texto mudou depois)`;
      return null;
    },
    /**
     * Conclui a norma numa escrita só: conferência (com a impressão do Markdown), tachados e `revisados`.
     * Antes de gravar, chama `validar(simulado)` com o estado como ficaria (mesmo formato de `ler()`); se ele
     * devolver problemas, nada é gravado. Devolve { ok: true, estado } ou { ok: false, problemas }.
     */
    concluir(norma, { registro, dels }, validar = () => []) {
      exigirNorma(norma);
      exigirTachados(norma, dels);
      const conferir = prepararConferencia(norma, registro);
      const e = lerArquivo();
      conferir(e);
      aplicarTachados(e, norma, dels);
      e.revisados.push(norma);
      const problemas = validar({ ...Object.fromEntries(SECOES.map((s_) => [s_, e[s_]])), revisados: [...new Set(e.revisados)], revisoes_cpc: lerRevisoes() });
      if (problemas.length) return { ok: false, problemas };
      return { ok: true, estado: gravar(e) };
    },
    /**
     * Marca a norma como "incorporada" na Revisão `numero` do registro de Revisões. Recusa se a conferência dela
     * estiver velha: confira de novo (verificar-fidelidade --registrar, aceitar, concluir) antes de incorporar.
     */
    incorporarRevisao(numero, norma) {
      exigirNorma(norma);
      const registro = existsSync(caminhoRevisoes) ? JSON.parse(readFileSync(caminhoRevisoes, 'utf8')) : { revisoes: [] };
      const revisao = (registro.revisoes ?? []).find((r) => r.numero === numero);
      if (!revisao) throw new Error(`Revisão ${numero} não está no registro de Revisões do CPC`);
      if (!(norma in (revisao.normas ?? {}))) throw new Error(`a Revisão ${numero} não altera ${norma}`);
      const velha = this.conferenciaVelha(norma);
      if (velha) throw new Error(`${velha}; confira de novo antes de incorporar a Revisão ${numero}`);
      revisao.normas[norma] = 'incorporada';
      const tmp = `${caminhoRevisoes}.${process.pid}.tmp`;
      writeFileSync(tmp, `${JSON.stringify(registro, null, 2)}\n`);
      renameSync(tmp, caminhoRevisoes);
      return revisao;
    },
  };
}
