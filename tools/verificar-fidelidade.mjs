#!/usr/bin/env node
// Verificador de fidelidade: compara o PDF de uma norma com o Markdown dela e imprime um relatório
// de divergências por página. Só grava alguma coisa com --registrar.
//
// Uso:
//   node verificar-fidelidade.mjs <norma.md>                 relatório detalhado de uma norma
//   node verificar-fidelidade.mjs <norma.md> --pdf <arq.pdf> usa o PDF indicado
//   node verificar-fidelidade.mjs --familia CPCs             uma família inteira (resumo)
//   node verificar-fidelidade.mjs --tudo                     o acervo inteiro (resumo por família)
//   node verificar-fidelidade.mjs --revisados                só as normas em `revisados` (controle/revisoes.json)
//   node verificar-fidelidade.mjs <pasta>                    qualquer pasta de normas
//   opções:  --pdfs <pasta>  pasta de PDFs (padrão: PDF_DIR ou a pasta de PDFs do Vault)
//            --por-pagina    (uma norma) só a contagem de divergências por página
//            --pagina N      (uma norma) relatório só da página N; o código de saída continua o da norma inteira
//            --detalhe       em lote, imprime também o relatório de cada norma com divergência
//            --registrar     grava a proveniência do PDF (arquivo, hash, data, revisão, nº de divergências
//                            sem explicação) em controle/revisoes.json do repositório; norma sem PDF
//                            fica registrada como "sem fonte"
//
// Divergências aceitas (`divergencias_aceitas` em controle/revisoes.json) contam como explicadas.
// Se a proveniência registrada tem hash diferente do PDF atual, o relatório avisa.
//
// Convenção de PDF: <pasta de PDFs>/<pasta da família>/<nome da norma com "_" trocado por espaço>.pdf
//   normas/CPCs/CPC_02.md  ->  CPCs/CPC 02.pdf
//
// Código de saída: 0 = nada sem explicação; 1 = há divergência sem explicação, PDF mudado ou erro;
// 2 = uso incorreto. Norma sem PDF ("sem fonte") não conta como falha.

import { compararComBase, formatarComparacao, resumoDoLote } from './base.mjs';
import { medirConferencia } from './conferencia.mjs';
import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { formatarPorPagina, formatarRelatorio, verificarFidelidade } from './fidelidade.mjs';
import { fonteDaNorma, pastaDePdfs } from './fonte.mjs';
import { codigoDeSaida, formatarItem, formatarResumo, listarNormas, verificarLote } from './lote.mjs';
import { extrairPaginas } from './poppler.mjs';
import {
  aceitasDe,
  avisoDeHash,
  hashDoArquivo,
  hojeIso,
} from './proveniencia.mjs';
import { ESTADO, RAIZ_DO_SITE, SEM_FONTE } from './repo.mjs';


function valorDe(argv, opcao) {
  const i = argv.indexOf(opcao);
  return i >= 0 ? argv[i + 1] : undefined;
}

/** Caminho da norma como o repositório o escreve: "normas/CPCs/CPC_02.md". */
const caminhoNoSite = (md) => fonteDaNorma(md).norma;

function main(argv) {
  const pdfDir = pastaDePdfs({ argv });
  const familia = valorDe(argv, '--familia');
  const registrar = argv.includes('--registrar');
  const comValor = new Set(['--pdf', '--pdfs', '--familia', '--base', '--pagina']);
  const posicionais = argv.filter((a, i) => !a.startsWith('--') && !comValor.has(argv[i - 1]));
  const estado = ESTADO.ler();
  const hoje = hojeIso();

  // registra a conferência de uma norma no controle (operação do estado editorial, grava na hora)
  const anotar = (md, pdf, resultado) => {
    const registro = pdf ? medirConferencia({ md, pdf, resultado, pdfDir, data: hoje }) : SEM_FONTE;
    ESTADO.registrarConferencia(caminhoNoSite(md), registro);
    return registro;
  };
  // avisa se o PDF mudou desde a proveniência registrada
  const conferirHash = (md, pdf) => (pdf ? avisoDeHash(estado.proveniencia?.[caminhoNoSite(md)], hashDoArquivo(pdf)) : null);

  // escopo: uma norma, uma pasta, uma família, as revisadas ou tudo
  let alvo = posicionais[0];
  if (argv.includes('--tudo')) alvo = join(RAIZ_DO_SITE, 'normas');
  if (familia) alvo = join(RAIZ_DO_SITE, 'normas', familia);
  const soRevisados = argv.includes('--revisados');
  if (!alvo && !soRevisados) {
    console.error('Uso: node verificar-fidelidade.mjs <norma.md | pasta> | --familia <nome> | --tudo | --revisados  [--pdf arq.pdf] [--pdfs pasta] [--detalhe] [--registrar]');
    return 2;
  }
  if (alvo && !existsSync(alvo)) {
    console.error(`Não encontrei: ${alvo}`);
    return 2;
  }

  // uma norma só: relatório detalhado
  if (alvo && statSync(alvo).isFile()) {
    const { pdf } = fonteDaNorma(alvo, { argv });
    if (!pdf) {
      console.error(`Sem fonte: não encontrei o PDF de ${basename(alvo)}. Use --pdf <arquivo.pdf> ou --pdfs <pasta>.`);
      if (registrar) {
        anotar(alvo, null);
        console.error(`Registrado como "${SEM_FONTE}".`);
      }
      return 0;
    }
    const aviso = conferirHash(alvo, pdf);
    const resultado = verificarFidelidade(extrairPaginas(pdf), readFileSync(alvo, 'utf8'), { aceitas: aceitasDe(estado, caminhoNoSite(alvo)) });
    const nome = basename(alvo, '.md').replaceAll('_', ' ');
    const pagina = valorDe(argv, '--pagina');
    console.log(argv.includes('--por-pagina') ? formatarPorPagina(resultado, { nome }) : formatarRelatorio(resultado, { nome, pagina: pagina && Number(pagina) }));
    if (aviso) console.log(`\n${aviso}`);
    if (registrar) {
      const r = anotar(alvo, pdf, resultado);
      console.log(`\nProveniência registrada: ${r.arquivo} (${r.revisao}), sha256 ${r.sha256.slice(0, 12)}…, ${r.sem_explicacao} sem explicação, ${r.tachados_a_conferir} linha(s) de tachado a conferir.`);
    }
    return resultado.semExplicacao.length || (aviso && !registrar) ? 1 : 0;
  }

  // lote: uma linha por norma, depois o resumo por família
  const detalhe = argv.includes('--detalhe');
  const normas = soRevisados ? estado.revisados.map((p) => join(RAIZ_DO_SITE, p)) : listarNormas(alvo);
  let mudados = 0;
  const lote = verificarLote(normas, {
    pdfDir,
    aceitasDe: (md) => aceitasDe(estado, caminhoNoSite(md)),
    aoTerminar: (item) => {
      const aviso = item.status !== 'erro' ? conferirHash(item.md, item.pdf) : null;
      console.log(formatarItem(item));
      if (aviso) {
        mudados += 1;
        console.log(`     ${aviso}`);
      }
      if (detalhe && item.status === 'com-divergencia') console.log(`${formatarRelatorio(item.resultado, { nome: item.nome })}\n`);
      if (registrar && item.status !== 'erro') anotar(item.md, item.pdf, item.resultado);
    },
  });
  console.log(`\n${formatarResumo(lote)}`);
  const arqBase = valorDe(argv, '--base');
  let piorou = 0;
  if (arqBase) {
    const atual = resumoDoLote(lote);
    if (argv.includes('--atualizar-base') || !existsSync(arqBase)) {
      writeFileSync(arqBase, `${JSON.stringify(atual, null, 1)}\n`);
      console.log(`\nBase gravada em ${arqBase} (${Object.keys(atual).length} normas).`);
    } else {
      const c = compararComBase(atual, JSON.parse(readFileSync(arqBase, 'utf8')));
      console.log(`\n${formatarComparacao(c)}`);
      piorou = c.reprova ? 1 : 0;
    }
  }
  if (registrar) {
    console.log(`\nProveniência registrada para ${lote.itens.filter((i) => i.status !== 'erro').length} norma(s) em controle/revisoes.json.`);
  }
  if (arqBase) return piorou;
  return codigoDeSaida(lote) || (mudados && !registrar ? 1 : 0);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  try {
    process.exitCode = main(process.argv.slice(2));
  } catch (erro) {
    console.error(erro.message);
    process.exitCode = 2;
  }
}
