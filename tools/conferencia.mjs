// Monta o registro de conferência de uma norma contra o PDF (o que o estado editorial grava): contagens do
// resultado do verificador, hash e revisão do PDF, e as linhas de tachado em que o risco do PDF e os <del>
// discordam. Usado por quem registra: verificar-fidelidade --registrar e aceitar --gravar.

import { readFileSync } from 'node:fs';
import { conferir, palavrasDoMarkdown } from './conferir-tachados.mjs';
import { arquivoDoPdf } from './fonte.mjs';
import { hashDoArquivo, hojeIso, montarProveniencia } from './proveniencia.mjs';
import { acharPalavrasDoPdf } from './tachados.mjs';

/** Registro de conferência da norma `md` contra `pdf`, a partir do `resultado` do verificador. */
export function medirConferencia({ md, pdf, resultado, pdfDir, data = hojeIso() }) {
  const tachados = conferir(acharPalavrasDoPdf(pdf), palavrasDoMarkdown(readFileSync(md, 'utf8'))).length;
  return montarProveniencia({ arquivo: arquivoDoPdf(pdf, pdfDir), hash: hashDoArquivo(pdf), resultado, data, tachados });
}
