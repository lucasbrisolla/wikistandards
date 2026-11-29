// Núcleo compartilhado: descoberta de normas, regras de lint e estado editorial.
// Sem dependências externas (Node >= 18).
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const ESTADO_PATH = join(ROOT, 'controle', 'revisoes.json');
export const REVISOES_CPC_PATH = join(ROOT, 'controle', 'revisoes-do-cpc.json');

export const FAMILIAS = [
  { dir: 'CPCs', titulo: 'Normas CPC', nome: 'CPCs' },
  { dir: 'ICPCs', titulo: 'Normas ICPC', nome: 'ICPCs' },
  { dir: 'NBC_TA_CTA', titulo: 'Normas NBC TA/CTA', nome: 'NBC TA/CTA' },
  { dir: 'NBC_TG_ITG_CTG_OTG', titulo: 'Normas NBC TG/ITG/CTG/OTG', nome: 'NBC TG/ITG/CTG/OTG' },
  { dir: 'NBC_TI', titulo: 'Normas NBC TI', nome: 'NBC TI' },
];

export function listarNormas() {
  const out = [];
  for (const fam of FAMILIAS) {
    const dir = join(ROOT, 'normas', fam.dir);
    if (!existsSync(dir)) continue;
    const arquivos = readdirSync(dir)
      .filter((f) => f.endsWith('.md'))
      .sort((a, b) => a.localeCompare(b, 'pt', { numeric: true }));
    for (const f of arquivos) out.push({ familia: fam, path: `normas/${fam.dir}/${f}` });
  }
  return out;
}

export function lerEstado() {
  const e = existsSync(ESTADO_PATH) ? JSON.parse(readFileSync(ESTADO_PATH, 'utf8')) : {};
  return {
    revisados: e.revisados ?? [],
    tachados: e.tachados ?? {},
    excecoes_sumario: e.excecoes_sumario ?? {},
    proveniencia: e.proveniencia ?? {},
    divergencias_aceitas: e.divergencias_aceitas ?? {},
    revisoes_cpc: existsSync(REVISOES_CPC_PATH) ? (JSON.parse(readFileSync(REVISOES_CPC_PATH, 'utf8')).revisoes ?? []) : [],
  };
}

// ---------- Revisões do CPC ainda não incorporadas ----------
// controle/revisoes-do-cpc.json lista, por Revisão, as normas que ela altera: "pendente" ou "incorporada".

export const SITUACOES_REVISAO = new Set(['pendente', 'incorporada']);

/** Revisões do CPC que alteram a norma e ainda não entraram no texto: [{ numero, vigencia }]. */
export function revisoesPendentes(path, revisoes = []) {
  return revisoes.filter((r) => r.normas?.[path] === 'pendente').map((r) => ({ numero: r.numero, vigencia: r.vigencia }));
}

/** Problemas de forma do registro de Revisões (lista vazia = válido). Caminhos inexistentes também contam. */
export function validarRevisoesCpc(revisoes, existe = () => true) {
  const erros = [];
  for (const r of revisoes) {
    if (!Number.isInteger(r.numero)) erros.push(`Revisão sem número inteiro: ${JSON.stringify(r.numero)}`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(r.aprovacao ?? '')) erros.push(`Revisão ${r.numero}: aprovacao deve ser AAAA-MM-DD`);
    for (const [path, situacao] of Object.entries(r.normas ?? {})) {
      if (!SITUACOES_REVISAO.has(situacao)) erros.push(`Revisão ${r.numero}: ${path} com situação "${situacao}"`);
      if (!existe(path)) erros.push(`Revisão ${r.numero}: ${path} não existe`);
    }
  }
  return erros;
}

// ---------- proveniência do PDF ----------
// Cada norma revisada registra contra qual PDF foi conferida. Quem grava é o verificador de
// fidelidade (fora do repositório, porque precisa do PDF); aqui só se confere a forma do registro.
//   { arquivo, sha256, conferido_em: "AAAA-MM-DD", revisao, sem_explicacao: n }   ou   "sem fonte"

export const SEM_FONTE = 'sem fonte';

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

/** A norma está fiel ao PDF registrado? Sem fonte conta como fiel (não há contra o que conferir). */
export function fielAoPdf(registro) {
  return registro === SEM_FONTE || (validarProveniencia(registro).length === 0 && registro.sem_explicacao === 0);
}

export const contarPalavras = (texto) => (texto.match(/\S+/g) ?? []).length;
export const formatarMilhar = (n) => n.toLocaleString('pt-BR');

const norm = (s) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

// Tolera variações de redação da própria fonte (ex.: "do/de contrato", "resulta/resultam").
function similares(a, b) {
  const ta = new Set(a.split(' '));
  const tb = new Set(b.split(' '));
  if (Math.min(ta.size, tb.size) < 3) return false;
  let comuns = 0;
  for (const t of ta) if (tb.has(t)) comuns++;
  return comuns / Math.max(ta.size, tb.size) >= 0.75;
}

// Remove blocos de código cercados para que as regras não leiam exemplos como conteúdo.
function linhasSemCodigo(texto) {
  let dentro = false;
  return texto.split('\n').map((l) => {
    if (/^\s*(```|~~~)/.test(l)) {
      dentro = !dentro;
      return '';
    }
    return dentro ? '' : l;
  });
}

function extrairSumario(linhas) {
  const ini = linhas.findIndex((l) => /^\|\s*(Sum[aá]rio|[ÍI]ndice)\s*\|/i.test(l)); // o PDF usa um ou outro
  if (ini < 0) return null;
  const entradas = [];
  for (let i = ini + 1; i < linhas.length && linhas[i].startsWith('|'); i++) {
    const cel = linhas[i].split('|').slice(1, -1).map((c) => c.trim());
    if (cel.every((c) => /^[-:\s]*$/.test(c))) continue; // separador
    const [nome = '', item = ''] = cel;
    if (!nome && entradas.length) entradas[entradas.length - 1] += ' ' + (cel.join(' ').trim());
    else if (nome) entradas.push(nome.replace(/\*+/g, ''));
    void item;
  }
  return entradas;
}

const SEM_PONTO_FINAL = (l) => l.trim() !== '' && !/[.:;!?)>|*"'”’\]]$/.test(l.trim()) && !/^(#|\||<(?!sup>)|```)/.test(l);
// continua em minúscula; alínea nova ("- (b) …") começa com parêntese e por isso não conta
const CONTINUACAO = (l) => /^(- )?[a-zà-ú]/.test(l);
const ENTREMEIO = (l) => l === '' || l.startsWith('<sup>') || /^<!--\s*image\s*-->$/.test(l.trim());

/**
 * Partido pela quebra de página com a continuação em maiúscula ("…de acordo com o Pronunciamento Técnico" /
 * "CPC 18 - …"). Maiúscula também começa parágrafo novo, então o critério é estreito: a linha anterior é longa
 * (80+ caracteres) e termina no meio da frase (letra minúscula ou vírgula), e a seguinte não é rótulo de item
 * ("B12.", "21A.", "38 a 42", "(a)"). Um título em texto simples também cai aqui: vira título (`#`), não emenda.
 */
const MEIO_DA_FRASE = (l) => SEM_PONTO_FINAL(l) && !l.startsWith('- ') && l.length >= 80 && /[a-zà-ú,]$/.test(l);
const ROTULO = /^(<del>)?(?:[A-Z]{1,3}\d+[A-Z]*|\d+[A-Z]*)\.?(\s|$)|^\d+ a \d+|^\(/;
const CONTINUACAO_MAIUSCULA = (l) => /^[A-ZÀ-Ú0-9$]/.test(l) && !ROTULO.test(l);

/** Linhas (a partir de 1) onde um parágrafo foi partido e a continuação começa em maiúscula. */
export function paragrafosCortadosMaiuscula(linhas) {
  const achados = [];
  for (let i = 0; i < linhas.length; i++) {
    if (!MEIO_DA_FRASE(linhas[i]) || linhas[i + 1] !== '') continue;
    let j = i + 1;
    while (j < linhas.length && ENTREMEIO(linhas[j])) j++;
    if (j < linhas.length && CONTINUACAO_MAIUSCULA(linhas[j])) achados.push(i + 1);
  }
  return achados;
}

/** Linhas (a partir de 1) onde um parágrafo foi partido pela quebra de página. */
export function paragrafosCortados(linhas) {
  const achados = [];
  for (let i = 0; i < linhas.length; i++) {
    if (!SEM_PONTO_FINAL(linhas[i]) || linhas[i + 1] !== '') continue;
    let j = i + 1;
    while (j < linhas.length && ENTREMEIO(linhas[j])) j++;
    if (j < linhas.length && CONTINUACAO(linhas[j])) achados.push(i + 1);
  }
  return achados;
}

const SEPARADOR_DE_TABELA = /^\|[-| :]+\|$/;
const celulasDe = (linha) => linha.split('|').slice(1, -1).map((c) => c.trim().replace(/^\*\*(.*)\*\*$/, '$1'));
/** Blocos de linhas seguidas de tabela Markdown ("| … |"), como pares [início, fim). */
function blocosDeTabela(linhas) {
  const blocos = [];
  for (let i = 0; i < linhas.length; ) {
    if (!linhas[i].startsWith('|')) {
      i++;
      continue;
    }
    let j = i;
    while (j < linhas.length && linhas[j].startsWith('|')) j++;
    blocos.push([i, j]);
    i = j;
  }
  return blocos;
}

/**
 * Número de milhar truncado pela extração ("1.320" lido como 1.32): célula com "1.32", "(5.4)", "$ 91.65"
 * numa tabela que tem outros valores com milhar. Devolve [{ linha, valor }].
 */
export function numerosTruncados(linhas) {
  const achados = [];
  const truncado = /^\(?\$?\s?\d{1,3}\.\d{1,2}\)?$/;
  for (const [a, b] of blocosDeTabela(linhas)) {
    if (!linhas.slice(a, b).some((l) => /\b\d{1,3}\.\d{3}\b/.test(l))) continue;
    for (let i = a; i < b; i++) {
      if (SEPARADOR_DE_TABELA.test(linhas[i])) continue;
      for (const c of celulasDe(linhas[i])) if (truncado.test(c)) achados.push({ linha: i + 1, valor: c });
    }
  }
  return achados;
}

/** Linhas de tabela com o mesmo texto em 3 ou mais colunas (célula mesclada do PDF repetida pela extração). */
export function celulasRepetidas(linhas) {
  return linhas
    .map((l, i) => {
      if (!l.startsWith('|')) return 0;
      // só célula com letra ou número: uma linha de "$" em cada coluna é legítima
      const cheias = celulasDe(l).filter((c) => /[\p{L}\d]/u.test(c));
      return cheias.length >= 3 && new Set(cheias).size === 1 ? i + 1 : 0;
    })
    .filter(Boolean);
}

/** "- (a) …; e (b) …": a alínea seguinte (letra seguinte) emendada dentro da linha da anterior. */
const ITEM_QUALQUER = /^(?:<del>)?(?:[A-Z]{1,3}\d+[A-Z]{0,2}\.|\d+[A-Z]+\.?|\d+\.) /;
// "6." abaixo de "5." ou de alínea abre lista numerada (o site mostra certo); os outros rótulos grudam
const COLA_ITEM = (cima, l) =>
  cima.trim() !== '' && !/^(#|\||<\/?t)/.test(cima) && !(/^(?:<del>)?\d+\. /.test(l) && /^((?:<del>)?\d+\. |\s*- )/.test(cima));

export function alineaEmendada(linha) {
  const m = /^- \(([a-y])\) /.exec(linha);
  if (!m) return false;
  const seguinte = String.fromCharCode(m[1].charCodeAt(0) + 1);
  return new RegExp(`;\\s+(e|ou)\\s+\\(${seguinte}\\)\\s`).test(linha);
}

/**
 * Regras mecânicas. Cada problema: { regra, nivel: 'erro'|'aviso', msg, linha? }.
 * Só `erro` impede a norma de contar como concluída.
 */
export function lintar(path, texto, estado) {
  const p = [];
  const linhas = linhasSemCodigo(texto);

  // 1. Cabeçalho: standard-header OU um único "# " — nunca os dois, nunca nenhum.
  const temHeader = /<div class="standard-header">/.test(texto);
  const h1 = linhas.map((l, i) => (/^# /.test(l) ? i + 1 : 0)).filter(Boolean);
  if (temHeader) {
    if (!/<h1 class="standard-title">[^<]+<\/h1>/.test(texto))
      p.push({ regra: 'cabecalho', nivel: 'erro', msg: 'standard-header sem <h1 class="standard-title"> preenchido' });
    if (!/<p class="standard-summary">[^<]*\S[^<]*<\/p>|<p class="standard-summary">[\s\S]*?<\/p>/.test(texto))
      p.push({ regra: 'cabecalho', nivel: 'erro', msg: 'standard-header sem <p class="standard-summary">' });
    if (h1.length)
      p.push({ regra: 'cabecalho', nivel: 'erro', msg: 'standard-header e "# " ao mesmo tempo', linha: h1[0] });
  } else if (h1.length !== 1) {
    p.push({
      regra: 'cabecalho',
      nivel: 'erro',
      msg: h1.length === 0 ? 'sem standard-header e sem "# " de título' : `${h1.length} headings "# " (esperado 1)`,
      linha: h1[0],
    });
  }

  // 2. Blocos de licença/boilerplate da conversão.
  linhas.forEach((l, i) => {
    if (/^#{1,6}\s*\**\s*(termos de uso|notice)\b/i.test(l) || /^\**\s*termos de uso\s*\**$/i.test(l.trim()))
      p.push({ regra: 'boilerplate', nivel: 'erro', msg: `bloco "${l.replace(/^#+\s*/, '').trim()}" deve ser removido`, linha: i + 1 });
  });

  // 3. Alíneas viradas em lista numerada pela conversão: "3. (a)".
  const quebradas = linhas.map((l, i) => (/^\d+\.\s+\([a-z]{1,4}\)/.test(l) ? i + 1 : 0)).filter(Boolean);
  if (quebradas.length)
    p.push({
      regra: 'alinea-quebrada',
      nivel: 'erro',
      msg: `${quebradas.length} alínea(s) como lista numerada (ex.: "3. (a)"); usar "- (a)"`,
      linha: quebradas[0],
    });

  // 4. Hierarquia de headings: sem saltos de nível.
  let ant = 0;
  const saltos = [];
  linhas.forEach((l, i) => {
    const m = /^(#{1,6})\s+\S/.exec(l);
    if (!m) return;
    const nivel = m[1].length;
    if (ant && nivel > ant + 1) saltos.push(i + 1);
    ant = nivel;
  });
  if (saltos.length)
    p.push({ regra: 'heading-salto', nivel: 'erro', msg: `${saltos.length} salto(s) de nível de heading`, linha: saltos[0] });

  // 5. Sumário × headings.
  const sumario = extrairSumario(linhas);
  if (sumario) {
    const headings = linhas.filter((l) => /^#{2,6}\s+\S/.test(l)).map((l) => norm(l.replace(/^#+\s*/, '')));
    const ignoradas = new Set((estado.excecoes_sumario[path] ?? []).map(norm));
    const faltando = sumario.filter((e) => {
      const n = norm(e);
      if (ignoradas.has(n)) return false;
      return n && !headings.some((h) => h === n || h.endsWith(n) || h.startsWith(n) || n.startsWith(h) || similares(n, h));
    });
    if (faltando.length)
      p.push({
        regra: 'sumario-sem-heading',
        nivel: 'erro',
        msg: `${faltando.length}/${sumario.length} entrada(s) do Sumário sem heading: ${faltando.slice(0, 3).join(' | ')}${faltando.length > 3 ? ' …' : ''}`,
      });
  }

  // 6. Tachados: <del> só até a quantidade confirmada visualmente no PDF.
  const dels = (texto.match(/<del>/g) ?? []).length;
  const confirmados = estado.tachados[path] ?? 0;
  if (dels > confirmados)
    p.push({
      regra: 'tachado-nao-confirmado',
      nivel: 'erro',
      msg: `${dels} <del> no arquivo, ${confirmados} confirmado(s) em controle/revisoes.json`,
    });

  // 7. Proveniência: norma revisada diz contra qual PDF foi conferida (o PDF em si não é exigido).
  if ((estado.revisados ?? []).includes(path)) {
    const registro = estado.proveniencia?.[path];
    if (registro === undefined) {
      p.push({
        regra: 'proveniencia',
        nivel: 'erro',
        msg: 'revisada sem proveniência do PDF em controle/revisoes.json (grave com o verificador de fidelidade, --registrar)',
      });
    } else {
      const forma = validarProveniencia(registro);
      if (forma.length) p.push({ regra: 'proveniencia', nivel: 'erro', msg: `proveniência inválida: ${forma.join('; ')}` });
      else if (!fielAoPdf(registro))
        p.push({
          regra: 'fidelidade',
          nivel: 'aviso',
          msg: `${registro.sem_explicacao} divergência(s) sem explicação contra o PDF (conferido em ${registro.conferido_em})`,
        });
    }
  }
  const aceitas = estado.divergencias_aceitas?.[path];
  if (aceitas !== undefined) {
    const forma = validarAceitas(aceitas);
    if (forma.length) p.push({ regra: 'divergencias-aceitas', nivel: 'erro', msg: forma.join('; ') });
  }

  // 8. Quebra de página do PDF que partiu um parágrafo: linha sem pontuação final, linha em branco
  //    (às vezes notas de rodapé ou um marcador de imagem no meio) e a continuação em minúscula.
  const cortados = paragrafosCortados(linhas);
  if (cortados.length)
    p.push({
      regra: 'paragrafo-cortado',
      nivel: 'aviso',
      msg: `${cortados.length} parágrafo(s) partido(s) pela quebra de página (texto continua em minúscula no parágrafo seguinte)`,
      linha: cortados[0],
    });

  // 8a. O mesmo, com a continuação em maiúscula (critério estreito; ver paragrafosCortadosMaiuscula).
  const cortadosM = paragrafosCortadosMaiuscula(linhas);
  if (cortadosM.length)
    p.push({
      regra: 'paragrafo-cortado-maiuscula',
      nivel: 'aviso',
      msg: `${cortadosM.length} parágrafo(s) que termina(m) no meio da frase seguido(s) de parágrafo em maiúscula: emende (estruturar --passo emendar) ou, se for título, marque com #`,
      linha: cortadosM[0],
    });

  // 8b. Item numerado colado numa linha tachada: o Markdown só deixa lista numerada interromper um
  //     parágrafo se começar em 1, então "4. …" logo depois de "<del>…</del>" vira continuação dela.
  const colados = linhas
    .map((l, i) => {
      if (i === 0) return 0;
      // item numerado logo depois de linha tachada
      if (/^<del>.*<\/del>/.test(linhas[i - 1]) && /^\d+[A-Z]?\. /.test(l) && !/^1\. /.test(l)) return i + 1;
      // parágrafo tachado logo depois de item de lista: vira continuação do item
      if (/^- /.test(linhas[i - 1]) && /^<del>\d/.test(l)) return i + 1;
      return 0;
    })
    .filter(Boolean);
  if (colados.length)
    p.push({ regra: 'tachado-colado', nivel: 'aviso', msg: `${colados.length} linha(s) tachada(s) colada(s) a um item vizinho; separe com uma linha em branco`, linha: colados[0] });

  // 8c. Item logo abaixo de outra linha de texto vira o mesmo parágrafo (ou a continuação de uma alínea).
  //     "B24.", "33B." e "60M" nunca são lista no Markdown; "6." é, quando a linha de cima é "5." ou alínea.
  const itensColados = linhas
    .map((l, i) => (i > 0 && ITEM_QUALQUER.test(l) && COLA_ITEM(linhas[i - 1], l) ? i + 1 : 0))
    .filter(Boolean);
  if (itensColados.length)
    p.push({ regra: 'item-colado', nivel: 'aviso', msg: `${itensColados.length} item(ns) ("B24.", "33B.") colado(s) na linha de cima, no mesmo parágrafo; separe com uma linha em branco`, linha: itensColados[0] });

  // 8d. Item que o conversor fez virar lista ("- B1.", "- 46A.") ou título ("### 70K.", "## 30. Para ilustrar:"):
  //     no site aparece com marcador ou no sumário. Título numerado de verdade ("## 1. hedge…", CPC 14) não conta.
  const emLista = linhas
    .map((l, i) => (/^- (?:<del>)?(?:[A-Z]{1,3}\d+[A-Z]{0,2}|\d+[A-Z]+)\. /.test(l) || /^#{2,6} (?:[A-Z]{1,3}\d+[A-Z]{0,2}\. |\d+[A-Z]*\. .*:$)/.test(l) ? i + 1 : 0))
    .filter(Boolean);
  if (emLista.length)
    p.push({ regra: 'item-em-lista', nivel: 'aviso', msg: `${emLista.length} item(ns) como lista ("- B1.") ou título ("### 70K."); tire o marcador e separe com linha em branco (estruturar --passo itens)`, linha: emLista[0] });

  // 9. Alínea seguinte emendada na anterior: "- (a) …; e (b) …".
  const emendadas = linhas.map((l, i) => (alineaEmendada(l) ? i + 1 : 0)).filter(Boolean);
  if (emendadas.length)
    p.push({ regra: 'alinea-emendada', nivel: 'aviso', msg: `${emendadas.length} alínea(s) emendada(s) na anterior (ex.: "- (a) …; e (b) …")`, linha: emendadas[0] });

  // 9b. Tabelas: número de milhar truncado ("1.32" por 1.320) e célula mesclada repetida em cada coluna.
  const truncados = numerosTruncados(linhas);
  if (truncados.length)
    p.push({
      regra: 'numero-truncado',
      nivel: 'aviso',
      msg: `${truncados.length} número(s) de tabela com cara de milhar truncado (ex.: "${truncados[0].valor}"); confira no PDF`,
      linha: truncados[0].linha,
    });
  const repetidas = celulasRepetidas(linhas);
  if (repetidas.length)
    p.push({ regra: 'celula-repetida', nivel: 'aviso', msg: `${repetidas.length} linha(s) de tabela com o mesmo texto em 3+ colunas (célula mesclada do PDF)`, linha: repetidas[0] });

  // 10. Revisão do CPC aprovada e ainda não incorporada ao texto (aviso: a fonte é que está atrasada).
  const pendentes = revisoesPendentes(path, estado.revisoes_cpc);
  if (pendentes.length)
    p.push({
      regra: 'revisao-pendente',
      nivel: 'aviso',
      msg: `Revisão(ões) do CPC ainda não incorporada(s): ${pendentes.map((r) => `nº ${r.numero} (vigência: ${r.vigencia})`).join('; ')}`,
    });

  // 11. Restos de conversão (aviso).
  const imgs = linhas.filter((l) => /<!--\s*image\s*-->/.test(l)).length;
  if (imgs) p.push({ regra: 'img-placeholder', nivel: 'aviso', msg: `${imgs} marcador(es) "<!-- image -->"` });
  if (/\n{4,}/.test(texto)) p.push({ regra: 'linhas-vazias', nivel: 'aviso', msg: '3+ linhas em branco seguidas' });

  // Norma revisada não pode ter defeito de estrutura conhecido: esses avisos viram erro.
  if ((estado.revisados ?? []).includes(path)) for (const x of p) if (DEFEITOS.has(x.regra)) x.nivel = 'erro';
  return p;
}

/** Avisos que apontam defeito real (não calibração): em norma revisada, são erro. */
export const DEFEITOS = new Set(['paragrafo-cortado', 'paragrafo-cortado-maiuscula', 'item-colado', 'item-em-lista', 'tachado-colado', 'alinea-emendada', 'img-placeholder']);

export function analisarTudo() {
  const estado = lerEstado();
  const revisados = new Set(estado.revisados);
  return listarNormas().map((n) => {
    const texto = readFileSync(join(ROOT, n.path), 'utf8');
    const problemas = lintar(n.path, texto, estado);
    const erros = problemas.filter((x) => x.nivel === 'erro');
    const revisado = revisados.has(n.path);
    const fiel = fielAoPdf(estado.proveniencia[n.path]);
    return {
      ...n,
      palavras: contarPalavras(texto),
      problemas,
      erros,
      revisado,
      fiel,
      // concluída = conferida contra o PDF, sem erro de lint e sem divergência sem explicação
      concluido: revisado && erros.length === 0 && fiel,
    };
  });
}
