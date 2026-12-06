#!/usr/bin/env node
// Registra divergências aceitas de uma norma em controle/revisoes.json, com o texto exato que o
// verificador vê (para casar depois sem erro de digitação), e a conferência recalculada na mesma gravação
// (não é preciso rodar verificar-fidelidade --registrar depois). Por padrão só MOSTRA o que registraria.
//
// Uso:  node aceitar.mjs <norma.md> --motivo "texto" [--pagina N] [--contendo "palavra"] [--pdf arq.pdf | --pdfs pasta] [--gravar]
//   --pagina    só as divergências sem explicação dessa página
//   --contendo  só as que têm essa palavra (de qualquer lado)
//   sem filtro, pega TODAS as sem explicação: use filtro sempre que der.
// Recusa quando o filtro não acha nada, ou quando falta o motivo.

import { existsSync, readFileSync } from 'node:fs';
import { verificarFidelidade } from './fidelidade.mjs';
import { fonteDaNorma } from './fonte.mjs';
import { medirConferencia } from './conferencia.mjs';
import { extrairPaginas } from './poppler.mjs';
import { aceitasDe } from './proveniencia.mjs';
import { ESTADO, palavrasDe } from './repo.mjs';

/** Divergências sem explicação que passam no filtro (página e/ou palavra contida). */
export function filtrarDivergencias(semExplicacao, { pagina, contendo } = {}) {
  const palavra = contendo ? palavrasDe(contendo).join(' ') : null;
  return semExplicacao.filter(
    (d) => (pagina === undefined || d.pagina === pagina) && (!palavra || [...d.antes, ...d.depois].join(' ').includes(palavra)),
  );
}

/** Aceitas com o texto exato de cada divergência (lado vazio fica ""). */
export function aceitasDasDivergencias(divergencias, motivo) {
  if (!motivo?.trim()) throw new Error('falta o motivo');
  return divergencias.map((d) => ({ pdf: d.antes.join(' '), markdown: d.depois.join(' '), motivo: `${motivo.trim()} (p.${d.pagina})` }));
}

function main(argv) {
  const valor = (op) => (argv.includes(op) ? argv[argv.indexOf(op) + 1] : undefined);
  const comValor = new Set(['--motivo', '--pagina', '--contendo', '--pdf', '--pdfs']);
  const alvo = argv.find((a, i) => !a.startsWith('--') && !comValor.has(argv[i - 1]));
  const motivo = valor('--motivo');
  if (!alvo || !existsSync(alvo) || !motivo) {
    console.error('Uso: node aceitar.mjs <norma.md> --motivo "texto" [--pagina N] [--contendo "palavra"] [--gravar]');
    return 2;
  }
  const { pdf, pdfDir, norma: caminho } = fonteDaNorma(alvo, { argv });
  if (!pdf) {
    console.error(`Sem fonte: não encontrei o PDF de ${alvo}. Use --pdf <arquivo.pdf> ou --pdfs <pasta>.`);
    return 2;
  }
  const estado = ESTADO.ler();
  const paginas = extrairPaginas(pdf);
  const r = verificarFidelidade(paginas, readFileSync(alvo, 'utf8'), { aceitas: aceitasDe(estado, caminho) });
  const pagina = valor('--pagina') === undefined ? undefined : Number(valor('--pagina'));
  const escolhidas = filtrarDivergencias(r.semExplicacao, { pagina, contendo: valor('--contendo') });
  if (!escolhidas.length) {
    console.error(`Nenhuma divergência sem explicação passa no filtro (há ${r.semExplicacao.length} no total).`);
    return 1;
  }
  const novas = aceitasDasDivergencias(escolhidas, motivo);
  for (const a of novas) console.log(`  PDF "${a.pdf}" → MD "${a.markdown}"  (${a.motivo})`);
  if (!argv.includes('--gravar')) {
    console.log(`\n${novas.length} aceita(s) a registrar. Nada foi gravado; use --gravar.`);
    return 0;
  }
  // a conferência é refeita já contando as novas aceitas e gravada junto: o controle não fica para trás
  const depois = verificarFidelidade(paginas, readFileSync(alvo, 'utf8'), { aceitas: [...aceitasDe(estado, caminho), ...novas] });
  const conferencia = medirConferencia({ md: alvo, pdf, pdfDir, resultado: depois });
  const lista = ESTADO.aceitarDivergencias(caminho, novas, conferencia).divergencias_aceitas[caminho];
  console.log(`\n${novas.length} aceita(s) gravada(s) em controle/revisoes.json (${lista.length} no total para ${caminho}); conferência registrada: ${conferencia.sem_explicacao} sem explicação.`);
  return 0;
}

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = main(process.argv.slice(2));
