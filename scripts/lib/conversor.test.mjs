// Restos do conversor: cada regra com o caso real que a motivou (CPC 25, 32, 33, 38, 41, 47) e os casos parecidos
// que NÃO são defeito (título de glossário em minúscula, nota fora do <del>, "- 5." de lista de verdade).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { impressaoDoTexto } from './estado.mjs';
import { restosDoConversor as R } from './conversor.mjs';
import { lintar } from './normas.mjs';

const achar = (regra, md) => R[regra].achar(md.split('\n'));

test('entidade HTML: "&amp;" e "&gt;" do conversor, não o "&" de verdade', () => {
  assert.deepEqual(achar('entidade-html', 'P&amp;D e outro\n($ 55 &gt; $ 49)'), [0, 1]);
  assert.deepEqual(achar('entidade-html', 'P&D e ($ 55 > $ 49)'), []);
});

test('LaTeX solto: "$$$ … $$", não o cifrão simples', () => {
  assert.deepEqual(achar('latex-solto', '$$$ 1.100 ÷ 500 ações = $ 2,20$$'), [0]);
  assert.deepEqual(achar('latex-solto', '$ 1.100 ÷ 500 ações = $ 2,20'), []);
});

test('caractere do conversor: glifo de uso privado, não o acento combinante', () => {
  assert.deepEqual(achar('caractere-do-conversor', '2.  instrumento financeiro;'), [0]);
  assert.deepEqual(achar('caractere-do-conversor', 'BENEFÍCIOS'), []);
});

test('sobrescrito solto: número sozinho entre linhas em branco, não número dentro de texto ou de tabela', () => {
  assert.deepEqual(achar('sobrescrito-solto', 'Dividendos: $ 10.000\n\n46\n\nTexto'), [2]);
  assert.deepEqual(achar('sobrescrito-solto', 'Dividendos: $ 10.000\n46\nTexto'), []);
  assert.deepEqual(achar('sobrescrito-solto', '\n1.000\n'), []);
});

test('título fragmento: pedaço de frase partida, não título de glossário em minúscula nem título que termina em ponto', () => {
  assert.deepEqual(achar('titulo-fragmento', '## ser utilizado; ou'), [0]);
  assert.deepEqual(achar('titulo-fragmento', '## que reflita o valor da contraprestação à qual a entidade espera ter direito.'), [0]);
  assert.deepEqual(achar('titulo-fragmento', '## consolidados.'), [0]);
  assert.deepEqual(achar('titulo-fragmento', '### agregação'), []);
  assert.deepEqual(achar('titulo-fragmento', '### relatórios financeiros para fins gerais'), []);
  assert.deepEqual(achar('titulo-fragmento', '### Exemplo 03: Gastos com emissão de ações.'), []);
});

test('número inventado: "5. 4A Este…" e "- 5." sozinho, não "5. Texto" nem "- 5. Texto"', () => {
  assert.deepEqual(achar('numero-inventado', '5. 4A Este Pronunciamento se aplica'), [0]);
  assert.deepEqual(achar('numero-inventado', '- 5.\n- Os seguintes termos'), [0]);
  assert.deepEqual(achar('numero-inventado', '5. Os seguintes termos\n- 5. Texto'), []);
});

test('item sem ponto em lista: "- 103 A Revisão…", não alínea nem nota sobrescrita', () => {
  assert.deepEqual(achar('item-sem-ponto-em-lista', '- 103 A Revisão de Pronunciamentos Técnicos nº 21'), [0]);
  assert.deepEqual(achar('item-sem-ponto-em-lista', '- <del>178 A Revisão'), [0]);
  assert.deepEqual(achar('item-sem-ponto-em-lista', '- (a) texto\n- <sup>1</sup> Para exemplos\n- 3 itens listados em minúscula'), []);
});

test('nota da Revisão dentro do <del>', () => {
  assert.deepEqual(achar('nota-dentro-do-del', '<del>texto antigo (Alterado pela Revisão CPC 03)</del>'), [0]);
  assert.deepEqual(achar('nota-dentro-do-del', '<del>texto antigo</del> (Alterado pela Revisão CPC 03)'), []);
});

// ---------- no lint ----------
const NORMA = 'normas/CPCs/CPC_99.md';
const TEXTO = '<div class="standard-header">\n  <h1 class="standard-title">CPC 99 · Teste</h1>\n  <p class="standard-summary">Pronunciamento</p>\n</div>\n\n1. Texto.\n';
const estado = (revisada) => ({ revisados: revisada ? [NORMA] : [], tachados: {}, excecoes_sumario: {}, proveniencia: {}, divergencias_aceitas: {} });

test('em norma revisada os restos do conversor são erro; a nota dentro do <del> continua aviso', () => {
  const texto = `${TEXTO}\nP&amp;D.\n\n- 103 A Revisão de Pronunciamentos.\n\n<del>texto (Eliminado pela Revisão CPC 12)</del>\n`;
  const cru = lintar(NORMA, texto, estado(false));
  const rev = lintar(NORMA, texto, { ...estado(true), texto_conferido: { [NORMA]: impressaoDoTexto(texto) } });
  const por = (p, nivel) => p.filter((x) => x.nivel === nivel).map((x) => x.regra).filter((r) => ['entidade-html', 'item-sem-ponto-em-lista', 'nota-dentro-do-del'].includes(r)).sort();
  assert.deepEqual(por(cru, 'aviso'), ['entidade-html', 'item-sem-ponto-em-lista', 'nota-dentro-do-del']);
  assert.deepEqual(por(rev, 'erro'), ['entidade-html', 'item-sem-ponto-em-lista']);
  assert.deepEqual(por(rev, 'aviso'), ['nota-dentro-do-del']);
});
