// Explicações estruturais do verificador: chamada de nota sobrescrita, tabela HTML e trecho movido.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { colarSobrescritos, DISTANCIA_MAXIMA_DE_MOVIDO, faixasDeTabelas, verificarFidelidade } from './fidelidade.mjs';

const enche = (n, prefixo = 'w') => Array.from({ length: n }, (_, i) => `${prefixo}${i}`).join(' ');
const verificar = (pdf, md, opcoes) => verificarFidelidade([pdf], md, opcoes);

// ---------- chamada de nota ----------

test('chamada de nota sobrescrita vira palavra colada, como o PDF extrai', () => {
  assert.equal(colarSobrescritos('fins gerais<sup>1</sup> é'), 'fins gerais1 é');
  assert.equal(colarSobrescritos('<sup>1</sup> Ao longo'), '<sup>1</sup> Ao longo', 'no começo da linha (texto da nota) fica separado');
  const r = verificar('o objetivo para fins gerais1 é fornecer informações', 'o objetivo para fins gerais<sup>1</sup> é fornecer informações');
  assert.equal(r.divergencias.length, 0);
});

test('sem o sobrescrito, número solto continua sendo divergência', () => {
  const r = verificar('o objetivo para fins gerais1 é fornecer informações', 'o objetivo para fins gerais 1 é fornecer informações');
  assert.equal(r.semExplicacao.length, 1);
});

// ---------- tabela HTML ----------

const PDF_TABELA = `texto antes da tabela ${enche(10, 'a')}\nEvento Custo histórico Valor justo\nVenda despesas iguais ao custo receita recebida\ntexto depois ${enche(10, 'b')}`;
const tabela = (celulas) =>
  `texto antes da tabela ${enche(10, 'a')}\n\n<table>\n<tr><th>Evento</th><th>Custo histórico</th><th>Valor justo</th></tr>\n<tr><th>Venda</th>${celulas}</tr>\n</table>\n\ntexto depois ${enche(10, 'b')}`;

test('as faixas de tabela são achadas em palavras do Markdown', () => {
  const md = tabela('<td>receita recebida</td><td>despesas iguais ao custo</td>');
  const [f] = faixasDeTabelas(md);
  assert.equal(f.fim - f.inicio, 12); // Evento Custo histórico Valor justo · Venda · receita recebida · despesas iguais ao custo
  assert.equal(f.inicio, 14); // "texto antes da tabela" (4) + 10
});

test('tabela com as mesmas palavras em outra ordem: explicada', () => {
  const r = verificar(PDF_TABELA, tabela('<td>receita recebida</td><td>despesas iguais ao custo</td>'));
  assert.ok(r.divergencias.length > 0, 'a ordem difere');
  assert.equal(r.semExplicacao.length, 0);
  assert.ok(r.explicadas.every((d) => d.motivo.startsWith('tabela')));
});

test('tabela com UMA palavra a menos: nada da tabela é explicado', () => {
  const r = verificar(PDF_TABELA, tabela('<td>receita</td><td>despesas iguais ao custo</td>'));
  assert.ok(r.semExplicacao.length > 0);
  assert.ok(!r.explicadas.some((d) => d.motivo.startsWith('tabela')));
});

test('tabela com uma palavra trocada: nada da tabela é explicado', () => {
  const r = verificar(PDF_TABELA, tabela('<td>receita paga</td><td>despesas iguais ao custo</td>'));
  assert.ok(r.semExplicacao.length > 0);
});

test('a mesma reordenação FORA de tabela não é explicada como tabela', () => {
  const md = `texto antes da tabela ${enche(10, 'a')}\n\nEvento Custo histórico Valor justo\nVenda receita recebida despesas iguais ao custo\n\ntexto depois ${enche(10, 'b')}`;
  const r = verificar(PDF_TABELA, md);
  assert.ok(!r.explicadas.some((d) => d.motivo.startsWith('tabela')));
});

test('coluna que o PDF lê antes da legenda da tabela (CPC 08): entra na conta da tabela', () => {
  // a coluna sai fora de ordem (3 2 1): só a conta da tabela explica, não a regra de "mudou de lugar"
  const pdf = `texto ${enche(10, 'a')} ano 3 2 1 legenda da tabela saldo 10 20 30 fim ${enche(10, 'b')}`;
  const md = `texto ${enche(10, 'a')}\n\n**legenda da tabela**\n\n| ano | saldo |\n|---|---|\n| 1 | 10 |\n| 2 | 20 |\n| 3 | 30 |\n\nfim ${enche(10, 'b')}`;
  const r = verificar(pdf, md);
  assert.equal(r.semExplicacao.length, 0, JSON.stringify(r.semExplicacao.map((d) => [d.antes, d.depois])));
});

test('trecho só do PDF LONGE da tabela não entra na conta dela', () => {
  const pdf = `texto ano 1 2 3 ${enche(120, 'a')} legenda saldo 10 20 30 fim`;
  const md = `texto ${enche(120, 'a')} legenda\n\n| ano | saldo |\n|---|---|\n| 1 | 10 |\n| 2 | 20 |\n| 3 | 30 |\n\nfim`;
  assert.ok(verificar(pdf, md).semExplicacao.length > 0);
});

test('duas tabelas vizinhas lidas juntas pelo PDF (CPC 08): a conta fecha somando as duas', () => {
  // os anos das duas tabelas saem numa sequência só, fora de ordem; cada tabela sozinha não fecha a conta
  const pdf = `texto ${enche(10, 'a')} 2 1 ano 1 0 ano cdi 12 9 saldo 100 200 fim ${enche(10, 'b')}`;
  const md = `texto ${enche(10, 'a')}\n\n| ano | cdi |\n|---|---|\n| 1 | 12 |\n| 2 | 9 |\n\n| ano | saldo |\n|---|---|\n| 0 | 100 |\n| 1 | 200 |\n\nfim ${enche(10, 'b')}`;
  const r = verificar(pdf, md);
  assert.equal(r.semExplicacao.length, 0, JSON.stringify(r.semExplicacao.map((d) => [d.antes, d.depois])));
});

test('aceita vale como equivalência dentro da tabela, e é marcada como usada', () => {
  const pdf = PDF_TABELA.replace('Venda', 'Vend a');
  const aceitas = [{ pdf: 'Vend a', markdown: 'Venda', motivo: 'palavra quebrada na célula' }];
  const com = verificar(pdf, tabela('<td>receita recebida</td><td>despesas iguais ao custo</td>'), { aceitas });
  assert.equal(com.semExplicacao.length, 0);
  assert.deepEqual(com.aceitasSemUso, []);
  const sem = verificar(pdf, tabela('<td>receita recebida</td><td>despesas iguais ao custo</td>'));
  assert.ok(sem.semExplicacao.length > 0, 'sem a aceita, a palavra unida reprova');
});

// ---------- trecho movido ----------

test('trecho que reaparece idêntico logo adiante: mudou de lugar', () => {
  const r = verificar(`comitê de pronunciamentos cpc 13 adoção inicial ${enche(5)}`, `cpc 13 adoção inicial comitê de pronunciamentos ${enche(5)}`);
  assert.equal(r.semExplicacao.length, 0);
  assert.ok(r.explicadas.every((d) => d.motivo.startsWith('mudou de lugar')));
});

test('trecho que reaparece LONGE demais: não é explicado', () => {
  const longe = enche(DISTANCIA_MAXIMA_DE_MOVIDO + 20);
  const r = verificar(`comitê de pronunciamentos ${longe} fim`, `${longe} comitê de pronunciamentos fim`);
  assert.ok(r.semExplicacao.length > 0);
});

test('trecho que reaparece com uma palavra diferente: não é explicado', () => {
  const r = verificar(`comitê de pronunciamentos cpc 13 adoção ${enche(5)}`, `cpc 13 adoção comitê dos pronunciamentos ${enche(5)}`);
  assert.ok(r.semExplicacao.length > 0);
});

test('em pedaços na mesma ordem ("2 3 4" → "2", "3", "4"): mudou de lugar', () => {
  const pdf = `texto 1 2 3 4 nota um ${enche(4, 'x')} nota dois ${enche(4, 'y')} nota três ${enche(4, 'z')} nota quatro fim`;
  const md = `texto 1 nota um ${enche(4, 'x')} 2 nota dois ${enche(4, 'y')} 3 nota três ${enche(4, 'z')} 4 nota quatro fim`;
  const r = verificar(pdf, md);
  assert.equal(r.semExplicacao.length, 0);
  assert.ok(r.explicadas.some((d) => /em 3 pedaços/.test(d.motivo)));
});

test('em pedaços fora de ordem: não é explicado', () => {
  const pdf = `texto 1 2 3 4 nota um ${enche(4, 'x')} nota dois ${enche(4, 'y')} nota três ${enche(4, 'z')} nota quatro fim`;
  const md = `texto 1 nota um ${enche(4, 'x')} 3 nota dois ${enche(4, 'y')} 2 nota três ${enche(4, 'z')} 4 nota quatro fim`;
  const r = verificar(pdf, md);
  assert.ok(r.semExplicacao.length > 0);
});

test('palavra só removida (sem reaparecer) continua sem explicação', () => {
  const r = verificar(`a entidade deve aplicar este pronunciamento ${enche(5)}`, `a entidade deve aplicar pronunciamento ${enche(5)}`);
  assert.equal(r.semExplicacao.length, 1);
});

test('tabela certa + palavra perdida FORA dela: a tabela se explica, a perda fora não', () => {
  const pdf = PDF_TABELA.replace('texto depois', 'texto importante depois');
  const r = verificar(pdf, tabela('<td>receita recebida</td><td>despesas iguais ao custo</td>'));
  assert.equal(r.semExplicacao.length, 1);
  assert.deepEqual(r.semExplicacao[0].antes, ['importante']);
  assert.ok(r.explicadas.some((d) => d.motivo.startsWith('tabela')));
});

test('aceita sem relação com a tabela não é gasta por ela', () => {
  const aceitas = [{ pdf: 'outra coisa', markdown: 'qualquer', motivo: 'x' }];
  const r = verificar(PDF_TABELA, tabela('<td>receita recebida</td><td>despesas iguais ao custo</td>'), { aceitas });
  assert.equal(r.semExplicacao.length, 0);
  assert.deepEqual(r.aceitasSemUso, aceitas);
});

// ---------- trecho movido: parte de um acréscimo maior e distância por tamanho ----------

const NOTAS_PDF = `lista a primeira alínea e 7 8 9 nota sete ${enche(6, 'x')} nota oito ${enche(6, 'y')} nota nove ${enche(6, 'z')} b receitas do período fim`;

test('alínea emendada às notas ("b receitas do período 7"): cada parte casa com um trecho movido', () => {
  const md = `lista a primeira alínea e b receitas do período 7 nota sete ${enche(6, 'x')} 8 nota oito ${enche(6, 'y')} 9 nota nove ${enche(6, 'z')} fim`;
  const r = verificar(NOTAS_PDF, md);
  assert.equal(r.semExplicacao.length, 0);
});

test('acréscimo com uma palavra que não veio de lugar nenhum continua sem explicação', () => {
  const md = `lista a primeira alínea e b receitas do período novidade 7 nota sete ${enche(6, 'x')} 8 nota oito ${enche(6, 'y')} 9 nota nove ${enche(6, 'z')} fim`;
  const r = verificar(NOTAS_PDF, md);
  assert.ok(r.semExplicacao.some((d) => d.depois.includes('novidade')));
});

test('trecho longo (5+ palavras) reaparecendo a 250 palavras: mudou de lugar', () => {
  const nota = 'ativos passivos receitas e despesas estão definidos';
  const r = verificar(`${nota} ${enche(250)} fim`, `${enche(250)} ${nota} fim`);
  assert.equal(r.semExplicacao.length, 0);
});

test('trecho curto (menos de 5 palavras) a 250 palavras: não', () => {
  const r = verificar(`ativos passivos ${enche(250)} fim`, `${enche(250)} ativos passivos fim`);
  assert.ok(r.semExplicacao.length > 0);
});

test('número de item com letra ("B18") lido fora do lugar, a 250 palavras: mudou de lugar (CPC 51)', () => {
  const r = verificar(`a entidade b18 a deve ${enche(250)} fim`, `a entidade a deve ${enche(250)} b18 fim`);
  assert.equal(r.semExplicacao.length, 0, JSON.stringify(r.semExplicacao));
});

test('número sem letra ("18") a 250 palavras: não (pode ser qualquer número do texto)', () => {
  const r = verificar(`a entidade 18 a deve ${enche(250)} fim`, `a entidade a deve ${enche(250)} 18 fim`);
  assert.ok(r.semExplicacao.length > 0);
});

test('trecho longo além do limite de distância: não', () => {
  const nota = 'ativos passivos receitas e despesas estão definidos';
  const r = verificar(`${nota} ${enche(450)} fim`, `${enche(450)} ${nota} fim`);
  assert.ok(r.semExplicacao.length > 0);
});

test('não se casa um trecho pulando palavras no meio de um acréscimo', () => {
  // "alfa beta" sai junto do PDF, mas no Markdown aparece separado por "x1 x2 x3"
  const pdf = `início alfa beta ${enche(5, 'm')} x1 x2 x3 ${enche(5, 'n')} fim`;
  const md = `início ${enche(5, 'm')} ${enche(5, 'n')} alfa x1 x2 x3 beta fim`;
  const r = verificar(pdf, md);
  assert.ok(r.semExplicacao.length > 0);
});

// ---------- número de página, troca movida e tabela Markdown ----------
import { limparPaginas } from './fidelidade.mjs';

test('número da página no meio da página é texto (item 1 do índice); no rodapé, sai', () => {
  const [p1] = limparPaginas(['Título\nÍndice\nObjetivo\nItem\n1\nDefinições\n2\nForma\n3\ntexto\n1']);
  assert.match(p1.texto, /Item\n1\nDefinições/);
  assert.ok(!/texto\n1$/.test(p1.texto), 'o 1 do rodapé sai');
});

test('troca cujos dois lados mudaram de lugar: explicada', () => {
  // título reordenado: "cpc 44 demonstrações combinadas" sai de depois do comitê e vai para antes
  const pdf = `comitê de pronunciamentos cpc 44 demonstrações combinadas índice objetivo ${enche(5)}`;
  const md = `cpc 44 demonstrações combinadas comitê de pronunciamentos índice objetivo ${enche(5)}`;
  const r = verificar(pdf, md);
  assert.equal(r.semExplicacao.length, 0);
});

test('troca com um lado que não veio de lugar nenhum: não', () => {
  const pdf = `comitê de pronunciamentos cpc 44 demonstrações combinadas índice objetivo ${enche(5)}`;
  const md = `cpc 44 demonstrações combinadas comitê de pronunciamentos sumário objetivo ${enche(5)}`;
  const r = verificar(pdf, md);
  assert.ok(r.semExplicacao.some((d) => d.depois.includes('sumário')));
});

test('tabela Markdown também conta como tabela', () => {
  const pdf = `antes ${enche(8, 'a')}\nÍndice\nObjetivo e alcance\nItem\n9\nDefinições\n2 - 12\ndepois ${enche(8, 'b')}`;
  const md = `antes ${enche(8, 'a')}\n\n| Índice | Item |\n|---|---|\n| Objetivo e alcance | 9 |\n| Definições | 2 - 12 |\n\ndepois ${enche(8, 'b')}`;
  const r = verificar(pdf, md);
  assert.equal(r.semExplicacao.length, 0);
  assert.ok(r.explicadas.some((d) => d.motivo.startsWith('tabela')));
  const errada = md.replace('| 9 |', '| 8 |');
  assert.ok(verificar(pdf, errada).semExplicacao.length > 0, 'número errado na tabela reprova');
});

// ---------- bloco "Termos de uso"/"Notice" com palavras grudadas na frente ----------
import { separarBlocoDeTermos } from './fidelidade.mjs';

const NOTICE = `notice ${enche(40, 'n')}`.split(' ');

test('bloco Notice com uma palavra grudada na frente: a palavra se separa do bloco', () => {
  const [prefixo, bloco] = separarBlocoDeTermos({ tipo: 'removido', posicaoAntes: 10, antes: ['introdução', ...NOTICE] });
  assert.deepEqual(prefixo.antes, ['introdução']);
  assert.equal(bloco.antes[0], 'notice');
  assert.equal(bloco.posicaoAntes, 11);
});

test('sem bloco, ou com o bloco longe demais do começo, nada se separa', () => {
  assert.equal(separarBlocoDeTermos({ tipo: 'removido', posicaoAntes: 0, antes: ['a', 'b', 'c'] }).length, 1);
  const longe = ['a', 'b', 'c', 'd', 'e', 'f', ...NOTICE];
  assert.equal(separarBlocoDeTermos({ tipo: 'removido', posicaoAntes: 0, antes: longe }).length, 1);
  assert.equal(separarBlocoDeTermos({ tipo: 'trocado', posicaoAntes: 0, antes: ['introdução', ...NOTICE], depois: ['x'] }).length, 1);
});

test('no relatório: o bloco é explicado e a palavra da frente casa como movida', () => {
  // PDF lê "introdução" (do índice) colada ao bloco Notice; no Markdown ela fica no índice, antes de "objetivo"
  const pdf = `cabeçalho ${enche(6, 'c')} sumário item objetivo 1 introdução ${NOTICE.join(' ')} fim ${enche(6, 'f')}`;
  const md = `cabeçalho ${enche(6, 'c')} sumário item introdução objetivo 1 fim ${enche(6, 'f')}`;
  const r = verificar(pdf, md);
  assert.equal(r.semExplicacao.length, 0);
  assert.ok(r.explicadas.some((d) => /Termos de uso/.test(d.motivo)));
  assert.ok(r.explicadas.some((d) => d.antes.join(' ') === 'introdução' && d.motivo.startsWith('mudou de lugar')));
});


// ---------- número truncado ----------
import { numeroTruncado } from './fidelidade.mjs';

test('número truncado: "1.32" é "1.320" sem os zeros; "1.33" ou "1.302" não', () => {
  assert.equal(numeroTruncado('1.320', '1.32'), true);
  assert.equal(numeroTruncado('2.300', '2.3'), true);
  assert.equal(numeroTruncado('1.320', '1.33'), false);
  assert.equal(numeroTruncado('1.302', '1.3'), false);
  assert.equal(numeroTruncado('1.320', '1.320'), false);
});

test('no relatório, o número truncado vem com reparo seguro', () => {
  const r = verificar(`total ${enche(5)} 1.320 fim`, `total ${enche(5)} 1.32 fim`);
  const [d] = r.semExplicacao;
  assert.equal(d.classe, 'numero-truncado');
  assert.deepEqual(d.reparo, { de: '1.32', para: '1.320', segura: true });
});

test('comparação truncada (textos diferentes demais) nunca sai sem divergência, nem com tabela por perto', () => {
  // a divergência simbólica da comparação truncada (as 20 primeiras palavras de cada lado) cai numa tabela
  // que tem essas mesmas palavras em outra ordem
  const vinte = Array.from({ length: 20 }, (_, i) => `w${i}`);
  const pdf = `${vinte.join(' ')} ${enche(60, 'p')}`;
  const md = `| ${[...vinte].reverse().join(' ')} |\n|---|\n\n${enche(60, 'm')}`;
  const r = verificarFidelidade([pdf], md, { maxD: 5 });
  assert.equal(r.truncado, true);
  assert.ok(r.semExplicacao.length > 0);
});

test('divergência grande (mais de 60 palavras) colada à tabela não entra pela folga', () => {
  // parágrafo de 70 palavras que, no Markdown, vem invertido e depois da tabela: não é leitura de tabela
  const setenta = Array.from({ length: 70 }, (_, i) => `x${i}`);
  const pdf = `${enche(20, 'a')} ${setenta.join(' ')} ano 1 saldo 10 ${enche(20, 'b')}`;
  const md = `${enche(20, 'a')}\n\n| saldo | ano |\n|---|---|\n| 10 | 1 |\n\n${[...setenta].reverse().join(' ')} ${enche(20, 'b')}`;
  assert.ok(verificar(pdf, md).semExplicacao.length > 0);
});
