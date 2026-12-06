// Fonte da norma: de onde vem uma norma do repositório. Para um Markdown, o caminho no site, a família, a pasta
// de PDFs e o PDF de origem. A precedência das opções mora só aqui:
//   PDF:            --pdf <arquivo>  >  achado na pasta de PDFs
//   pasta de PDFs:  --pdfs <pasta>   >  variável PDF_DIR  >  PDF_DIR_PADRAO
// Convenção de nome: <pasta de PDFs>/<pasta da família>/<nome da norma com "_" trocado por espaço>.pdf (ou o
// nome igual ao do Markdown): normas/CPCs/CPC_02.md -> CPCs/CPC 02.pdf.

import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { RAIZ_DO_SITE } from './repo.mjs';

export const PDF_DIR_PADRAO = join(homedir(), 'Dropbox', 'Obsidian Vault', '3. Arquivos', 'Wiki Standards', 'PDF');

const valorDe = (argv, opcao) => (argv.includes(opcao) ? argv[argv.indexOf(opcao) + 1] : undefined);

/** Pasta de PDFs: --pdfs, depois a variável PDF_DIR, depois a pasta padrão. */
export const pastaDePdfs = ({ argv = [], env = process.env } = {}) => valorDe(argv, '--pdfs') ?? env.PDF_DIR ?? PDF_DIR_PADRAO;

/** PDF da norma na pasta de PDFs, ou null. */
export function localizarPdf(caminhoMd, pdfDir = pastaDePdfs()) {
  const nome = basename(caminhoMd, '.md');
  const familia = basename(dirname(resolve(caminhoMd)));
  return [join(pdfDir, familia, `${nome.replaceAll('_', ' ')}.pdf`), join(pdfDir, familia, `${nome}.pdf`)].find((c) => existsSync(c)) ?? null;
}

/** Caminho do PDF relativo à pasta de PDFs ("CPCs/CPC 02.pdf"), ou o nome do arquivo se estiver fora dela. */
export function arquivoDoPdf(pdf, pdfDir = pastaDePdfs()) {
  const r = relative(pdfDir, pdf);
  return r.startsWith('..') || isAbsolute(r) ? basename(pdf) : r.split('\\').join('/');
}

/**
 * Tudo sobre a origem da norma `md`: { md, norma (caminho no site), familia, pdfDir, pdf, arquivoDoPdf }.
 * `pdf` e `arquivoDoPdf` são null quando não há PDF (norma "sem fonte"). `argv` são as opções da linha de comando.
 */
export function fonteDaNorma(md, { argv = [], env = process.env, raiz = RAIZ_DO_SITE } = {}) {
  const pdfDir = pastaDePdfs({ argv, env });
  const pdf = valorDe(argv, '--pdf') ?? localizarPdf(md, pdfDir);
  return {
    md: resolve(md),
    norma: relative(raiz, resolve(md)).split('\\').join('/'),
    familia: basename(dirname(resolve(md))),
    pdfDir,
    pdf: pdf && existsSync(pdf) ? pdf : null,
    arquivoDoPdf: pdf && existsSync(pdf) ? arquivoDoPdf(pdf, pdfDir) : null,
  };
}
