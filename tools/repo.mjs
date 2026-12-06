// Localiza o repositório wikistandards e carrega dele a regra única de palavras, o normalizador e o estado editorial.
// As ferramentas daqui dependem do repositório (nunca o contrário): o repositório não precisa
// saber que elas existem.
//
// Ordem de busca do repositório: variável SITE_DIR; o repositório que contém esta pasta (tools/);
// a pasta irmã `wikistandards-t01` (worktree de desenvolvimento). Vale a primeira que tiver
// todos os módulos necessários.

import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const AQUI = dirname(fileURLToPath(import.meta.url));
const MODULOS = [join('scripts', 'lib', 'palavras.mjs'), join('scripts', 'lib', 'normalizador.mjs'), join('scripts', 'lib', 'estado.mjs')];

const candidatos = [process.env.SITE_DIR, resolve(AQUI, '..'), resolve(AQUI, '..', 'wikistandards-t01')]
  .filter(Boolean)
  .map((c) => resolve(c));

export const RAIZ_DO_SITE = candidatos.find((c) => MODULOS.every((m) => existsSync(join(c, m))));

if (!RAIZ_DO_SITE) {
  throw new Error(
    `Não encontrei o repositório com ${MODULOS.join(' e ')} em: ${candidatos.join(', ')}. ` +
      'Aponte o repositório com SITE_DIR=/caminho/do/wikistandards.',
  );
}

const carregar = (modulo) => import(pathToFileURL(join(RAIZ_DO_SITE, modulo)).href);

export const { palavrasDe, compararPalavras } = await carregar(MODULOS[0]);

/** Limites de diferenças tentados em ordem; norma de ~100 mil palavras (PME) estoura o primeiro. */
export const LIMITES_DE_DIFERENCAS = [4000, 16000, 64000];

/**
 * compararPalavras com escalada: se o limite estoura (`truncado`), repete com o seguinte. Sem isso, norma grande
 * aparece como "11% de similaridade" quando está 97% fiel. `maxD` explícito (ou MAX_D no ambiente) vale sozinho,
 * sem escalada. Devolve o resultado com `maxDUsado`.
 */
export function compararPalavrasEscalando(antes, depois, opcoes = {}) {
  const fixo = opcoes.maxD ?? (Number(process.env.MAX_D) || null);
  const limites = fixo ? [fixo] : LIMITES_DE_DIFERENCAS;
  let r;
  for (const maxD of limites) {
    r = compararPalavras(antes, depois, { ...opcoes, maxD });
    r.maxDUsado = maxD;
    if (!r.truncado) break;
  }
  return r;
}
export const { normalizar, confirmarSemMudarPalavras } = await carregar(MODULOS[1]);
// o controle editorial (controle/revisoes.json) só se lê e grava por aqui: operações com nome, formato canônico
export const { estadoEditorial, impressaoDoTexto, SEM_FONTE } = await carregar(MODULOS[2]);
export const ESTADO = estadoEditorial(RAIZ_DO_SITE);
// o lint das normas é opcional (os testes com repositório falso só têm os módulos de palavras)
const LINT = join('scripts', 'lib', 'normas.mjs');
const ITENS = join('scripts', 'lib', 'itens.mjs');
// gramática de rótulos e os defeitos de item (achar + consertar): o lint acusa, o estruturar conserta
export const { ehItem, ehRotuloDeLetra, itemColado, itemEmLista, tachadoColado } = existsSync(join(RAIZ_DO_SITE, ITENS)) ? await carregar(ITENS) : {};
const ALINEAS = join('scripts', 'lib', 'alineas.mjs');
export const { alineaEmendada, alineaNumerada, romanaSemRecuo } = existsSync(join(RAIZ_DO_SITE, ALINEAS)) ? await carregar(ALINEAS) : {};
export const { lintar, paragrafosCortados, paragrafosCortadosMaiuscula } = existsSync(join(RAIZ_DO_SITE, LINT)) ? await carregar(LINT) : {};
