// Proveniência do PDF e critério de "concluída" (o repositório exige o registro, não o PDF).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { impressaoDoTexto } from './estado.mjs';
import { fielAoPdf, lerEstado, lintar, revisoesPendentes, ROOT, SEM_FONTE, validarAceitas, validarProveniencia, validarRevisoesCpc } from './normas.mjs';

const NORMA = 'normas/CPCs/CPC_99.md';
const TEXTO = '<div class="standard-header">\n  <h1 class="standard-title">CPC 99 · Teste</h1>\n  <p class="standard-summary">Pronunciamento</p>\n</div>\n\n1. Texto.\n';
const REGISTRO = {
  arquivo: 'CPCs/CPC 99.pdf',
  sha256: 'a'.repeat(64),
  conferido_em: '2026-11-27',
  revisao: 'CPC_99',
  sem_explicacao: 0,
  tachados_a_conferir: 0,
};
const estado = (extra = {}) => ({ revisados: [NORMA], tachados: {}, excecoes_sumario: {}, proveniencia: {}, divergencias_aceitas: {}, ...extra });
// conferência válida e em dia com o texto (registro + impressão digital do Markdown)
const emDia = (texto, registro = REGISTRO) => ({ proveniencia: { [NORMA]: registro }, texto_conferido: { [NORMA]: impressaoDoTexto(texto) } });
const regras = (problemas, nivel) => problemas.filter((p) => !nivel || p.nivel === nivel).map((p) => p.regra);

test('registro completo e "sem fonte" são válidos', () => {
  assert.deepEqual(validarProveniencia(REGISTRO), []);
  assert.deepEqual(validarProveniencia(SEM_FONTE), []);
});

test('registro incompleto ou malformado é inválido, com o campo que falta', () => {
  assert.match(validarProveniencia({ ...REGISTRO, sha256: 'abc' }).join(), /sha256/);
  assert.match(validarProveniencia({ ...REGISTRO, conferido_em: '27/11/2026' }).join(), /conferido_em/);
  assert.match(validarProveniencia({ ...REGISTRO, sem_explicacao: -1 }).join(), /sem_explicacao/);
  assert.match(validarProveniencia({ ...REGISTRO, revisao: ' ' }).join(), /revisao/);
  assert.match(validarProveniencia({ ...REGISTRO, arquivo: 'CPC 99.docx' }).join(), /arquivo/);
  assert.equal(validarProveniencia('sem pdf').length, 1);
  assert.equal(validarProveniencia(null).length, 1);
});

test('fiel ao PDF: zero sem explicação ou sem fonte; com divergência ou sem registro, não', () => {
  assert.equal(fielAoPdf(REGISTRO), true);
  assert.equal(fielAoPdf(SEM_FONTE), true);
  assert.equal(fielAoPdf({ ...REGISTRO, sem_explicacao: 3 }), false);
  assert.equal(fielAoPdf(undefined), false);
  assert.equal(fielAoPdf({ ...REGISTRO, sha256: 'x' }), false);
});

test('lint: norma revisada sem proveniência é erro, e a mensagem diz como registrar', () => {
  const erro = lintar(NORMA, TEXTO, estado()).find((p) => p.regra === 'proveniencia');
  assert.equal(erro?.nivel, 'erro');
  assert.match(erro.msg, /sem proveniência.*--registrar/);
});

test('lint: norma NÃO revisada sem proveniência não é cobrada', () => {
  assert.ok(!regras(lintar(NORMA, TEXTO, estado({ revisados: [] }))).includes('proveniencia'));
});

test('lint: proveniência válida passa; malformada é erro', () => {
  assert.deepEqual(lintar(NORMA, TEXTO, estado(emDia(TEXTO))), []);
  assert.deepEqual(lintar(NORMA, TEXTO, estado(emDia(TEXTO, SEM_FONTE))), []);
  assert.ok(regras(lintar(NORMA, TEXTO, estado({ proveniencia: { [NORMA]: { ...REGISTRO, sha256: '' } } })), 'erro').includes('proveniencia'));
});

test('lint: divergência sem explicação é aviso (não quebra o check), com a contagem', () => {
  const p = lintar(NORMA, TEXTO, estado({ proveniencia: { [NORMA]: { ...REGISTRO, sem_explicacao: 4 } } }));
  assert.deepEqual(regras(p, 'erro'), []);
  const aviso = p.find((x) => x.regra === 'fidelidade');
  assert.equal(aviso.nivel, 'aviso');
  assert.match(aviso.msg, /^4 divergência/);
});

test('divergências aceitas precisam de trecho e motivo', () => {
  assert.deepEqual(validarAceitas([{ pdf: 'a b', markdown: '', motivo: 'bloco removido' }]), []);
  assert.match(validarAceitas([{ pdf: 'a', markdown: 'b', motivo: '' }]).join(), /motivo/);
  assert.match(validarAceitas([{ pdf: '', markdown: '', motivo: 'x' }]).join(), /pdf/);
  assert.equal(validarAceitas('x').length, 1);
  const p = lintar(NORMA, TEXTO, estado({ proveniencia: { [NORMA]: REGISTRO }, divergencias_aceitas: { [NORMA]: [{ pdf: 'a' }] } }));
  assert.ok(regras(p, 'erro').includes('divergencias-aceitas'));
});

// ---------- parágrafo cortado e alínea emendada (avisos) ----------
import { alineaEmendada, paragrafosCortados, paragrafosCortadosMaiuscula } from './normas.mjs';

test('parágrafo partido pela quebra de página é apontado, com a linha', () => {
  const md = ['- 1.1 O objetivo forma a base. O conceito de entidade que', '', 'reporta, elementos e mensuração decorrem do objetivo.'];
  assert.deepEqual(paragrafosCortados(md), [1]);
});

test('partido com notas de rodapé ou marcador de imagem no meio também é apontado', () => {
  const md = ['Informações', '', '<sup>5</sup> Ao longo da Estrutura Conceitual.', '', 'financeiras com valor preditivo.'];
  assert.deepEqual(paragrafosCortados(md), [1]);
  assert.deepEqual(paragrafosCortados(['passou a abranger', '', '<!-- image -->', '', 'inclusive os bens.']), [1]);
});

test('não é parágrafo cortado: frase terminada, título, tabela, alínea nova ou continuação em maiúscula', () => {
  assert.deepEqual(paragrafosCortados(['Fim da frase.', '', 'começo em minúscula']), []);
  assert.deepEqual(paragrafosCortados(['## Título sem ponto', '', 'texto']), []);
  assert.deepEqual(paragrafosCortados(['| a | b |', '', 'texto']), []);
  assert.deepEqual(paragrafosCortados(['- (a) primeira alínea; e', '', '- (b) segunda alínea.']), []);
  assert.deepEqual(paragrafosCortados(['texto sem ponto', '', 'Outro parágrafo.']), []);
});

// Casos reais (CPC 19 itens 11 e 24, CPC 15, CPC 30), achados só à vista na revisão de 29/11.
const LONGA = 'Eu investidor deve contabilizar esse investimento utilizando o método da equivalência, de acordo com o';
test('continuação em maiúscula depois de linha longa que para no meio da frase é apontada', () => {
  assert.deepEqual(paragrafosCortadosMaiuscula([LONGA + ' Pronunciamento Técnico', '', 'CPC 18 - Investimento em Coligada.']), [1]);
  assert.deepEqual(paragrafosCortadosMaiuscula([LONGA + ' que outros', '', '<sup>1</sup> Nota.', '', 'Pronunciamentos Técnicos se aplicam.']), [1]);
  assert.deepEqual(paragrafosCortadosMaiuscula([LONGA + ' Passivos Contingentes e Ativos,', '', 'Contingentes. Os passivos.']), [1]);
});

test('não é continuação em maiúscula: título curto, conta, rótulo de item, alínea, frase terminada ou lista', () => {
  assert.deepEqual(paragrafosCortadosMaiuscula(['9. Vendas de unidades imobiliárias', '', 'Este exemplo foi retirado.']), [], 'linha curta');
  assert.deepEqual(paragrafosCortadosMaiuscula([LONGA + ' valor de $ 8', '', 'Observe-se que o AVP.']), [], 'termina em número');
  assert.deepEqual(paragrafosCortadosMaiuscula([LONGA + ' contrato', '', 'B12. Negócios em conjunto.']), [], 'rótulo de item');
  assert.deepEqual(paragrafosCortadosMaiuscula([LONGA + ' contrato', '', '38 a 42. (Eliminados).']), [], 'faixa de itens');
  assert.deepEqual(paragrafosCortadosMaiuscula([LONGA + ' contrato', '', '(b) segunda alínea.']), [], 'alínea');
  assert.deepEqual(paragrafosCortadosMaiuscula([LONGA + ' contrato.', '', 'Outro parágrafo.']), [], 'frase terminada');
  assert.deepEqual(paragrafosCortadosMaiuscula(['- ' + LONGA + ' contrato', '', 'Outro parágrafo.']), [], 'linha de lista');
  assert.deepEqual(paragrafosCortadosMaiuscula(['## ' + LONGA, '', 'Outro parágrafo.']), [], 'título');
});

test('em norma revisada, a continuação em maiúscula é erro; em norma crua, aviso', () => {
  const texto = `${TEXTO}\n${LONGA} Pronunciamento Técnico\n\nCPC 18 - Investimento em Coligada.\n`;
  const rev = lintar(NORMA, texto, estado({ proveniencia: { [NORMA]: REGISTRO } }));
  assert.deepEqual(regras(rev, 'erro'), ['paragrafo-cortado-maiuscula']);
  assert.deepEqual(regras(lintar(NORMA, texto, estado({ revisados: [] })), 'aviso'), ['paragrafo-cortado-maiuscula']);
});

test('alínea seguinte emendada na anterior é apontada; enumeração no meio da frase, não', () => {
  assert.equal(alineaEmendada('- (a) ativos e passivos; e (b) receitas e despesas para o período.'), true);
  assert.equal(alineaEmendada('- (b) uma coisa; ou (c) outra.'), true);
  assert.equal(alineaEmendada('18. É permitido desde que: (i) as condições; e (ii) a documentação.'), false);
  assert.equal(alineaEmendada('18. A entidade deve: (a) reconhecer o ativo; e (b) mensurá-lo.'), false, 'enumeração em prosa, com letra seguinte');
  assert.equal(alineaEmendada('- (a) ativos; e (c) receitas.'), false, 'só a letra seguinte');
  assert.equal(alineaEmendada('- (a) ativos e passivos; e'), false);
});

test('em norma não revisada, alínea emendada e parágrafo cortado são aviso, não erro', () => {
  const texto = `${TEXTO}\n- (a) ativos; e (b) receitas.\n\nconceito de entidade que\n\nreporta.\n`;
  const p = lintar(NORMA, texto, estado({ revisados: [] }));
  assert.deepEqual(regras(p, 'erro'), []);
  assert.deepEqual(regras(p, 'aviso').sort(), ['alinea-emendada', 'paragrafo-cortado']);
});

test('a tabela de sumário pode se chamar "Índice" (como no PDF): entrada sem título é erro', () => {
  const comIndice = `${TEXTO}\n| Índice | Item |\n|---|---|\n| OBJETIVO | 1 |\n| ALCANCE | 2 |\n\n## Objetivo\n\n1. Texto.\n`;
  const p = lintar(NORMA, comIndice, estado({ revisados: [] }));
  const erro = p.find((x) => x.regra === 'sumario-sem-heading');
  assert.ok(erro, 'ALCANCE não tem título');
  assert.match(erro.msg, /ALCANCE/);
  assert.ok(!lintar(NORMA, `${comIndice}\n## Alcance\n\n2. Texto.\n`, estado({ revisados: [] })).some((x) => x.regra === 'sumario-sem-heading'));
});

test('item de letra ("B24.") colado na linha de cima vira o mesmo parágrafo: aviso; com linha em branco, não', () => {
  const comRegistro = (md) => lintar(NORMA, md, estado({ revisados: [] }));
  assert.deepEqual(regras(comRegistro(`${TEXTO}\nB23. Texto.\nB24. Outro.\n`), 'aviso'), ['item-colado']);
  assert.deepEqual(regras(comRegistro(`${TEXTO}\n- (a) alínea;\nB2. Item seguinte.\n`), 'aviso'), ['item-colado']);
  assert.ok(!regras(comRegistro(`${TEXTO}\nB23. Texto.\n\nB24. Outro.\n`)).includes('item-colado'));
  for (const md of ['33A. Texto.\n33B. Outro.', '5C. Texto.\n6. Outro.', '60L Texto.\n60M Outro.', 'Parágrafo.\n12. Item.'])
    assert.ok(regras(comRegistro(`${TEXTO}\n${md}\n`)).includes('item-colado'), md);
  for (const md of ['3. Texto.\n4. Outro.', '- (b) alínea;\n5. Item.', '### Título\n5. Item.', '5A. Texto.\n\n6. Outro.'])
    assert.ok(!regras(comRegistro(`${TEXTO}\n${md}\n`)).includes('item-colado'), md);
  for (const l of ['- B1. Item.', '- 46A. Item.', '- <del>C3. Item.</del>', '### 70K. Exemplo:', '## IE16. Item.', '## 30. Para ilustrar:'])
    assert.ok(regras(comRegistro(`${TEXTO}\n${l}\n`)).includes('item-em-lista'), l);
  for (const l of ['- (a) alínea;', '## 1. hedge de valor justo de estoque', '- 5. lista numerada', '## Objetivo:', '- CPC 18 - Investimento'])
    assert.ok(!regras(comRegistro(`${TEXTO}\n${l}\n`)).includes('item-em-lista'), l);
  assert.ok(!regras(comRegistro(`${TEXTO}\n## Apêndice B\nB1. Texto.\n`)).includes('item-colado'), 'depois de título não cola');
});

test('item numerado colado numa linha tachada é aviso; com linha em branco, ou item 1 ou alínea, não', () => {
  const colado = `${TEXTO}\n<del>4. Texto antigo.</del>\n4. Texto novo.\n`;
  const p = lintar(NORMA, colado, estado({ revisados: [] }));
  assert.deepEqual(regras(p, 'aviso'), ['tachado-colado']);
  const separado = `${TEXTO}\n<del>4. Texto antigo.</del>\n\n4. Texto novo.\n`;
  assert.ok(!regras(lintar(NORMA, separado, estado({ revisados: [] }))).includes('tachado-colado'));
  assert.ok(!regras(lintar(NORMA, `${TEXTO}\n<del>1. Antigo.</del>\n1. Novo.\n`, estado({ revisados: [] }))).includes('tachado-colado'));
  assert.ok(!regras(lintar(NORMA, `${TEXTO}\n<del>- (a) antigo.</del>\n- (a) novo.\n`, estado({ revisados: [] }))).includes('tachado-colado'));
});

test('parágrafo tachado colado logo depois de item de lista também é tachado-colado', () => {
  const colado = `${TEXTO}\n- (c) subvenções governamentais.\n<del>2. Este Pronunciamento não é aplicável em:</del>\n`;
  assert.ok(regras(lintar(NORMA, colado, estado({ revisados: [], tachados: { [NORMA]: 1 } })), 'aviso').includes('tachado-colado'));
  const separado = colado.replace('.\n<del>', '.\n\n<del>');
  assert.ok(!regras(lintar(NORMA, separado, estado({ revisados: [], tachados: { [NORMA]: 1 } }))).includes('tachado-colado'));
});

// ---------- tabelas: número truncado e célula repetida (avisos) ----------
import { celulasRepetidas, numerosTruncados } from './normas.mjs';

test('número de milhar truncado numa tabela com milhares é apontado', () => {
  const t = ['| Empréstimos | 1.040 | 250 | 1.49 |', '|---|---|---|---|', '| Dívida | **1.040** | (90) | **2.3** |', '| Outro | 1.320 | (5.4) | $ 91.65 |'];
  assert.deepEqual(numerosTruncados(t).map((x) => x.valor), ['1.49', '2.3', '(5.4)', '$ 91.65']);
});

test('sem milhar na tabela (ex.: números de item no sumário), nada é apontado', () => {
  assert.deepEqual(numerosTruncados(['| Introdução | 1.1 |', '|---|---|', '| Objetivo | 1.12 |']), []);
  assert.deepEqual(numerosTruncados(['texto 1.32 fora de tabela', '| a | 1.320 |']), []);
});

test('célula mesclada repetida em 3+ colunas é apontada; 2 colunas iguais ou separador, não', () => {
  const t = ['| Balanço | Balanço | Balanço |', '|---|---|---|', '| a | a | b |', '| x | x |'];
  assert.deepEqual(celulasRepetidas(t), [1]);
});

test('lint: os dois são aviso', () => {
  const texto = `${TEXTO}\n| A | A | A |\n|---|---|---|\n| b | 1.000 | 1.4 |\n`;
  const p = lintar(NORMA, texto, estado(emDia(texto)));
  assert.deepEqual(regras(p, 'erro'), []);
  assert.deepEqual(regras(p, 'aviso').sort(), ['celula-repetida', 'numero-truncado']);
});

test('linha de "$" (ou traços) em cada coluna não é célula repetida', () => {
  assert.deepEqual(celulasRepetidas(['| | $ | $ | $ |', '| - | - | - | - |']), []);
});

test('proveniência sem a conferência de tachados é inválida', () => {
  const semTachados = { ...REGISTRO };
  delete semTachados.tachados_a_conferir;
  assert.match(validarProveniencia(semTachados).join(), /tachados_a_conferir/);
  assert.match(validarProveniencia({ ...REGISTRO, tachados_a_conferir: -1 }).join(), /tachados_a_conferir/);
});

test('em norma revisada, aviso de defeito vira erro; em norma não revisada continua aviso', () => {
  const cortado = `${TEXTO}\nTexto que termina sem ponto\n\ncontinua aqui.\n`;
  const revisada = lintar(NORMA, cortado, estado({ proveniencia: { [NORMA]: REGISTRO } }));
  assert.deepEqual(regras(revisada, 'erro'), ['paragrafo-cortado']);
  const crua = lintar(NORMA, cortado, estado({ revisados: [] }));
  assert.deepEqual(regras(crua, 'aviso'), ['paragrafo-cortado']);
});

test('aviso de calibração (número truncado, célula repetida) continua aviso mesmo em norma revisada', () => {
  const tabela = `${TEXTO}\n| a | b |\n|---|---|\n| 1.320 | 1.32 |\n`;
  const p = lintar(NORMA, tabela, estado({ proveniencia: { [NORMA]: REGISTRO } }));
  assert.ok(regras(p, 'aviso').includes('numero-truncado'));
  assert.ok(!regras(p, 'erro').includes('numero-truncado'));
});

// Revisões do CPC aprovadas e ainda não incorporadas ao texto das normas.
const REVISOES = [
  { numero: 26, aprovacao: '2024-04-05', vigencia: 'a definir', normas: { [NORMA]: 'pendente', 'normas/CPCs/CPC_48.md': 'incorporada' } },
  { numero: 28, aprovacao: '2025-10-10', vigencia: 'com o CPC 51', normas: { [NORMA]: 'incorporada' } },
];

test('revisão pendente vira aviso na norma; incorporada não', () => {
  assert.deepEqual(revisoesPendentes(NORMA, REVISOES), [{ numero: 26, vigencia: 'a definir' }]);
  assert.deepEqual(revisoesPendentes('normas/CPCs/CPC_48.md', REVISOES), []);
  const p = lintar(NORMA, TEXTO, estado({ ...emDia(TEXTO), revisoes_cpc: REVISOES }));
  assert.deepEqual(regras(p), ['revisao-pendente']);
  assert.equal(p[0].nivel, 'aviso');
  assert.match(p[0].msg, /nº 26/);
});

test('registro de Revisões: situação, data e caminho são conferidos', () => {
  assert.deepEqual(validarRevisoesCpc(REVISOES), []);
  assert.match(validarRevisoesCpc([{ ...REVISOES[0], normas: { [NORMA]: 'feita' } }]).join(), /situação "feita"/);
  assert.match(validarRevisoesCpc([{ ...REVISOES[0], aprovacao: '05/04/2024' }]).join(), /AAAA-MM-DD/);
  assert.match(validarRevisoesCpc(REVISOES, () => false).join(), /não existe/);
});

test('controle/revisoes-do-cpc.json é válido e só aponta normas que existem', () => {
  assert.deepEqual(validarRevisoesCpc(lerEstado().revisoes_cpc, (p) => existsSync(join(ROOT, p))), []);
});

test('em norma revisada, item como lista é erro; em norma crua, aviso', () => {
  const texto = `${TEXTO}\n- 46A. Item que virou lista.\n`;
  assert.deepEqual(regras(lintar(NORMA, texto, estado({ proveniencia: { [NORMA]: REGISTRO } })), 'erro'), ['item-em-lista']);
  assert.deepEqual(regras(lintar(NORMA, texto, estado({ revisados: [] })), 'aviso'), ['item-em-lista']);
});

// ---------- conferência velha: o texto mudou depois da conferência com o PDF ----------

test('conferência velha: impressão registrada diferente do texto atual é erro em revisada e aviso em norma crua', async () => {
  const { createHash } = await import('node:crypto');
  const hash = (t) => createHash('sha256').update(t).digest('hex');
  const texto = `${TEXTO}\nMais texto.\n`;
  const comImpressao = (h, revisados = [NORMA]) => estado({ revisados, proveniencia: { [NORMA]: REGISTRO }, texto_conferido: { [NORMA]: h } });
  assert.deepEqual(regras(lintar(NORMA, texto, comImpressao(hash(texto))), 'erro'), [], 'em dia: nada');
  assert.ok(!regras(lintar(NORMA, texto, comImpressao(hash(texto)))).includes('conferencia-velha'));
  const velha = lintar(NORMA, texto, comImpressao(hash(TEXTO)));
  assert.deepEqual(regras(velha, 'erro'), ['conferencia-velha']);
  assert.match(velha.find((p) => p.regra === 'conferencia-velha').msg, /verificar-fidelidade.*--registrar/);
  assert.deepEqual(regras(lintar(NORMA, texto, comImpressao(hash(TEXTO), [])), 'aviso'), ['conferencia-velha']);
});

test('conferência sem impressão do Markdown: só aviso (até a migração dos registros)', () => {
  const p = lintar(NORMA, TEXTO, estado({ proveniencia: { [NORMA]: REGISTRO } }));
  assert.deepEqual(regras(p, 'erro'), []);
  assert.deepEqual(regras(p, 'aviso'), ['conferencia-sem-impressao']);
  assert.ok(!regras(lintar(NORMA, TEXTO, estado({ revisados: [] }))).includes('conferencia-sem-impressao'), 'sem conferência: nada a comparar');
});

test('"sem fonte" também é comparado pela impressão do Markdown', async () => {
  const { createHash } = await import('node:crypto');
  const e = estado({ proveniencia: { [NORMA]: SEM_FONTE }, texto_conferido: { [NORMA]: createHash('sha256').update('outro').digest('hex') } });
  assert.deepEqual(regras(lintar(NORMA, TEXTO, e), 'erro'), ['conferencia-velha']);
});
