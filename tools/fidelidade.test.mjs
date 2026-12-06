import assert from 'node:assert/strict';
import { test } from 'node:test';
import { contarPorPagina, formatarPorPagina, formatarRelatorio, limparPaginas, verificarFidelidade } from './fidelidade.mjs';
import { extrairPaginas } from './poppler.mjs';

const BLOCO_TERMOS =
  'Termos de uso\n' +
  'Os pronunciamentos, interpretações e orientações do comitê, inclusive o texto da versão para pequenas e médias empresas, ' +
  'contêm material que está sujeito a direitos autorais da fundação, e todos os direitos ficam reservados, sendo vedada a reprodução.';

const pagina = (corpo, numero) => `${corpo}\n${numero}\nRODAPE_DA_NORMA`;

const PAGINAS = [
  pagina(`TÍTULO DA NORMA\n${BLOCO_TERMOS}\nObjetivo\nTexto do objetivo da norma.`, 1),
  pagina('Alcance\nA entidade deve aplicar este texto nos casos de alcance.', 2),
  pagina('Definições\nTermo é a palavra definida neste pronunciamento.', 3),
];

const MARKDOWN = [
  '# Título da norma',
  '',
  '## Objetivo',
  '',
  'Texto do **objetivo** da norma.',
  '',
  '## Alcance',
  '',
  '- A entidade deve aplicar este texto nos casos de alcance.',
  '',
  '## Definições',
  '',
  'Termo é a palavra [definida](/x) neste pronunciamento.',
].join('\n');

test('rodapé repetido e número de página são ignorados e não viram divergência', () => {
  const r = verificarFidelidade(PAGINAS, MARKDOWN);
  assert.deepEqual(
    r.ignorados.map((c) => c.linha),
    ['RODAPE_DA_NORMA'],
  );
  assert.equal(r.ignorados[0].vezes, 3);
  assert.equal(r.semExplicacao.length, 0);
});

test('o bloco "Termos de uso" removido de propósito aparece como explicado, na página certa', () => {
  const r = verificarFidelidade(PAGINAS, MARKDOWN);
  assert.equal(r.explicadas.length, 1);
  assert.equal(r.explicadas[0].pagina, 1);
  assert.ok(r.palavrasExplicadas >= 30);
  assert.equal(r.similaridadeSemExplicadas, 1);
});

test('bloco "Notice" removido de propósito também é explicado', () => {
  const notice = `Notice\n${'Este material pertence à fundação e não pode ser reproduzido sem autorização prévia por escrito. '.repeat(3)}`;
  const paginas = [pagina(`Título\n${notice}\nObjetivo texto.`, 1), pagina('Alcance texto.', 2), pagina('Definições texto.', 3)];
  const r = verificarFidelidade(paginas, '## Título\n\nObjetivo texto.\n\nAlcance texto.\n\nDefinições texto.');
  assert.equal(r.explicadas.length, 1);
  assert.equal(r.semExplicacao.length, 0);
});

test('um bloco curto removido NÃO é explicado: pode ser perda de verdade', () => {
  const paginas = [pagina('Título\nTermos de uso\nObjetivo texto.', 1), pagina('Alcance texto.', 2), pagina('Definições texto.', 3)];
  const r = verificarFidelidade(paginas, '## Título\n\nObjetivo texto.\n\nAlcance texto.\n\nDefinições texto.');
  assert.equal(r.explicadas.length, 0);
  assert.equal(r.semExplicacao.length, 1);
});

test('Markdown fiel ao PDF, só com formatação diferente, tem similaridade 1 e nenhuma divergência', () => {
  const paginas = [pagina('Objetivo\nTexto do objetivo.', 1), pagina('Alcance\nTexto do alcance.', 2), pagina('Definições\nTexto das definições.', 3)];
  const md = '## Objetivo\n\n- Texto **do** objetivo.\n\n## ALCANCE\n\nTexto do alcance.\n\n## Definições\n\nTexto    das definições.';
  const r = verificarFidelidade(paginas, md);
  assert.equal(r.divergencias.length, 0);
  assert.equal(r.similaridade, 1);
});

test('palavra trocada é atribuída à página do PDF, com contexto', () => {
  const md = MARKDOWN.replace('deve aplicar', 'pode aplicar');
  const r = verificarFidelidade(PAGINAS, md);
  assert.equal(r.semExplicacao.length, 1);
  const [d] = r.semExplicacao;
  assert.equal(d.pagina, 2);
  assert.equal(d.tipo, 'trocado');
  assert.deepEqual(d.antes, ['deve']);
  assert.deepEqual(d.depois, ['pode']);
  assert.ok(d.contexto.antes.includes('entidade'));
});

test('texto que só existe no PDF e texto que só existe no Markdown são distinguidos', () => {
  const soNoPdf = verificarFidelidade(PAGINAS, MARKDOWN.replace('Termo é a palavra', 'Termo é'));
  assert.equal(soNoPdf.semExplicacao[0].tipo, 'removido');
  assert.equal(soNoPdf.semExplicacao[0].pagina, 3);

  const soNoMd = verificarFidelidade(PAGINAS, MARKDOWN.replace('Termo é a palavra', 'Termo é sempre a palavra'));
  assert.equal(soNoMd.semExplicacao[0].tipo, 'adicionado');
  assert.deepEqual(soNoMd.semExplicacao[0].depois, ['sempre']);
});

test('com menos de 3 páginas não há como saber o que é rodapé repetido: nada é descartado', () => {
  const limpas = limparPaginas(['Texto um\nRODAPE', 'Texto dois\nRODAPE']);
  assert.ok(limpas.every((p) => p.texto.includes('RODAPE')));
});

test('linha repetida só é rodapé na borda: "(a)" no meio de várias páginas é texto da norma (CPC 51)', () => {
  const pagina = (n) => `CPC 51\nItem ${n} introdução:\n(a)\nprimeira alínea;\n(b)\nsegunda alínea.\nmais texto ${n}\nfim ${n}\nRODAPE`;
  const limpas = limparPaginas([1, 2, 3, 4].map(pagina));
  for (const p of limpas) {
    assert.match(p.texto, /^\(a\)$/m, 'a alínea (a) foi descartada');
    assert.match(p.texto, /^\(b\)$/m, 'a alínea (b) foi descartada');
    assert.doesNotMatch(p.texto, /RODAPE|^CPC 51$/m, 'cabeçalho e rodapé repetidos continuam saindo');
  }
});

test('norma longa com dois rodapés (corpo e anexo, CPC 09), cada um em menos da metade das páginas: os dois saem', () => {
  const paginas = Array.from({ length: 12 }, (_, i) => `texto ${i}\nmais ${i}\nmeio ${i}\nfim ${i}\n${i < 5 ? 'RODAPE CORPO' : 'RODAPE ANEXO'}`);
  const limpas = limparPaginas(paginas);
  assert.ok(limpas.every((p) => !p.texto.includes('RODAPE')), limpas.map((p) => p.texto).join(' | '));
});

test('norma curta (9 páginas): linha na borda de 3 páginas é texto ("Presidente", NBC TG 24)', () => {
  const paginas = Array.from({ length: 9 }, (_, i) => `texto ${i}\nmais ${i}\nmeio ${i}\nfim ${i}\n${i < 3 ? 'Presidente' : `outra ${i}`}`);
  assert.equal(limparPaginas(paginas).filter((p) => p.texto.includes('Presidente')).length, 3);
});

test('rodapé que o pdftotext pôs no meio de uma página (NBC TG 48) sai também dali', () => {
  const borda = (n) => `texto ${n}\nmais ${n}\nmeio ${n}\nfim ${n}\n©`;
  const limpas = limparPaginas([borda(1), borda(2), borda(3), 'texto 4\nmais 4\n©\nmeio 4\nfim 4\noutra 4\núltima 4']);
  assert.ok(limpas.every((p) => !p.texto.includes('©')), limpas.map((p) => p.texto).join(' | '));
});

test('o relatório diz a página, o que mudou e quantas divergências são explicadas', () => {
  const r = verificarFidelidade(PAGINAS, MARKDOWN.replace('deve aplicar', 'pode aplicar'));
  const texto = formatarRelatorio(r, { nome: 'NORMA X' });
  assert.match(texto, /somente leitura/);
  assert.match(texto, /NORMA X/);
  assert.match(texto, /Explicadas: 1/);
  assert.match(texto, /Sem explicação: 1/);
  assert.match(texto, /p\.2\s+trocado\s+deve → pode/);
});

test('--por-pagina conta por página; --pagina N mostra só aquela página', () => {
  const r = verificarFidelidade(PAGINAS, MARKDOWN.replace('deve aplicar', 'pode aplicar'));
  const porPagina = contarPorPagina(r);
  assert.ok(porPagina.some((c) => c.pagina === 2 && c.sem === 1), JSON.stringify(porPagina));
  assert.match(formatarPorPagina(r), /p\.2\s+1 \//);
  assert.match(formatarPorPagina(r), /total 1 \/ 1/);
  assert.match(formatarRelatorio(r, { pagina: 2 }), /Sem explicação: 1/);
  assert.match(formatarRelatorio(r, { pagina: 99 }), /Sem explicação: 0/);
});

// ---------- classes de divergência (ticket 04) ----------

const unica = (pdf, md) => verificarFidelidade([pdf], md).semExplicacao;

test('palavra partida que o PDF prova: classe própria e reparo seguro', () => {
  const [d] = unica('O investimento da controlada na entidade.', 'O investimento da control ada na entidade.');
  assert.equal(d.classe, 'palavra-partida');
  assert.deepEqual(d.reparo, { de: 'control ada', para: 'controlada', segura: true });
});

test('palavra partida só suspeita (a forma junta existe no PDF, mas não está pareada): só sinalizada', () => {
  const [d] = unica('A conversão é feita. Texto base da norma.', 'A conversão é feita. Texto base da norma. conver são');
  assert.equal(d.classe, 'palavra-partida');
  assert.equal(d.reparo.segura, false);
  assert.equal(d.reparo.para, 'conversão');
});

test('palavras que o Markdown juntou e o PDF separa: sinalizadas, sem reparo (pode ser erro ou conserto)', () => {
  const [d] = unica('Quem decide a gente ou o chefe.', 'Quem decide agente ou o chefe.');
  assert.equal(d.classe, 'palavras-unidas');
  assert.equal(d.reparo, null);
});

test('letra de alínea diferente do PDF é sinalizada como alínea', () => {
  const [d] = unica('(c) a entidade avalia o item.', '- (a) a entidade avalia o item.');
  assert.equal(d.classe, 'alinea');
  assert.deepEqual(d.antes, ['c']);
  assert.deepEqual(d.depois, ['a']);
});

test('palavra trocada por outra é uma troca, com o trecho do PDF e do Markdown e a página', () => {
  const paginas = [pagina('Texto de abertura.', 1), pagina('As baixas devem ser contabilizados como baixa.', 2), pagina('Texto final.', 3)];
  const md = 'Texto de abertura.\n\nAs baixas devem ser contabilizadas como baixa.\n\nTexto final.';
  const r = verificarFidelidade(paginas, md);
  const [d] = r.semExplicacao;
  assert.equal(d.classe, 'troca');
  assert.equal(d.pagina, 2);
  const relatorio = formatarRelatorio(r);
  assert.match(relatorio, /PDF: ….*\[contabilizados\].*…/);
  assert.match(relatorio, /MD:\s+….*\[contabilizadas\].*…/);
});

test('uma palavra trocada por DUAS outras diferentes NÃO é palavra partida: nada de reparo "seguro"', () => {
  const [d] = unica('A entidade deve pagar.', 'A entidade deve receber tributos.');
  assert.equal(d.classe, 'troca');
  assert.equal(d.reparo, null);
});

test('duas palavras trocadas por uma outra diferente NÃO são "palavras unidas"', () => {
  const [d] = unica('Veja a casa grande.', 'Veja teto grande.');
  assert.notEqual(d.classe, 'palavras-unidas');
  assert.equal(d.reparo, null);
});

test('troca entre palavras curtas de duas letras ("de" por "da") não é alínea', () => {
  const [d] = unica('O valor de mercado.', 'O valor da mercado.');
  assert.equal(d.classe, 'troca');
});

test('trecho que só existe de um lado continua sendo "só no PDF" / "só no Markdown"', () => {
  assert.equal(unica('um dois tres quatro', 'um dois quatro')[0].classe, 'so-no-pdf');
  assert.equal(unica('um dois quatro', 'um dois tres quatro')[0].classe, 'so-no-markdown');
});

test('o relatório mostra o reparo seguro e nunca grava nada', () => {
  const r = verificarFidelidade(['O investimento da controlada na entidade.'], 'O investimento da control ada na entidade.');
  const texto = formatarRelatorio(r);
  assert.match(texto, /palavra partida/);
  assert.match(texto, /reparo seguro.*"control ada" → "controlada"/);
  assert.match(texto, /somente leitura/);
});

test('sem o poppler, a mensagem diz claramente o que falta', () => {
  assert.throws(() => extrairPaginas('qualquer.pdf', { comando: 'pdftotext-que-nao-existe-aqui' }), /poppler.*não está instalado/);
});
