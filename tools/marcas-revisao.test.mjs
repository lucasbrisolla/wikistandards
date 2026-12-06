// Seções e auditoria das Revisões do CPC (funções puras; sem PDF).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { auditar, faltantes, semPontuacaoFinal, nomeDaNorma, palavrasDaSecao, secoes, trechos } from './marcas-revisao.mjs';

// linha no formato de marcasDaRevisao: partes [texto, marca] (marca null = sem marca)
const L = (pagina, ...partes) => ({ pagina, texto: partes.map(([t]) => t).join(' '), palavras: partes.map(([texto, marca]) => ({ texto, marca })) });
const s = (t) => [t, 'sublinhada'], x = (t) => [t, 'tachada'], n = (t) => [t, null];
const w = (t) => t.split(' ');

test('secoes: nome vem do cabeçalho, mesmo depois da 3ª linha, e para em "passam a vigorar"', () => {
  const linhas = [
    L(1, n('1.')), L(1, n('Altera o item 5 do CPC 04 (R1), que passa a vigorar')),
    L(2, n('2.')), L(2, n('Altera os itens')), L(2, n('2.6, 6.10.1,')), L(2, n('7.2.51, B2.7')), L(2, n('e B2.8')), L(2, n('do CPC 48, que passam a vigorar com a redação do CPC 04')),
    L(3, n('3.')), L(3, n('Inclui o item 9 na OCPC 07, que passa a vigorar')),
  ];
  assert.deepEqual(secoes(linhas).map((x) => x.nome), ['CPC 04', 'CPC 48', 'OCPC 07']);
  assert.equal(secoes(linhas)[1].linhas.length, 6);
});

test('secoes: norma citada depois de "passa a vigorar" não dá nome à seção', () => {
  const linhas = [L(1, n('4.')), L(1, n('Altera o item 3, que passa a vigorar conforme o CPC 04'))];
  assert.deepEqual(secoes(linhas).map((x) => x.nome), ['?']);
});

test('nomeDaNorma completa com zero', () => {
  assert.equal(nomeDaNorma('normas/CPCs/CPC_4.md'), 'CPC 04');
  assert.equal(nomeDaNorma('normas/ICPCs/ICPC_01.md'), 'ICPC 01');
});

test('trechos junta palavras seguidas com a mesma marca', () => {
  const ps = palavrasDaSecao([L(1, n('o'), s('texto novo'), x('texto velho'), s('mais'))]);
  assert.deepEqual(trechos(ps).map((t) => [t.marca, t.inicio, t.fim]), [['sublinhada', 1, 3], ['tachada', 3, 5], ['sublinhada', 5, 6]]);
});

test('faltantes: rótulos de itens seguidos no documento ("73B 73C texto") não faltam se cada um está no texto', () => {
  const vigente = w('73b além de apresentar 73c se ao aplicar');
  assert.deepEqual(faltantes(vigente, w('73b 73c')), []);
  assert.equal(faltantes(vigente, w('73b 73d')).length, 1, 'um rótulo que não existe continua faltando');
});

test('faltantes: trecho que atravessa itens com nota entre eles fica coberto', () => {
  const vigente = w('20b a entidade deve divulgar a informação 20c para cada classe a entidade deve divulgar');
  assert.deepEqual(faltantes(vigente, w('20b a entidade deve divulgar a informação 20c para cada classe')), []);
});

test('faltantes: devolve só a frase que sumiu; sobra curta presente no texto não conta', () => {
  const vigente = w('a entidade deve divulgar a informação requerida pelo item de reporte');
  assert.deepEqual(faltantes(vigente, w('a entidade deve divulgar a informação requerida a entidade deve avaliar o nível de detalhe')), [w('a entidade deve avaliar o nível de detalhe')]);
  assert.deepEqual(faltantes(vigente, w('de reporte a entidade deve divulgar')), []);
  assert.deepEqual(faltantes(vigente, w('a entidade deve divulgar nunca a informação requerida pelo item')), [['nunca']]);
});

const secaoIcpc01 = {
  nome: 'ICPC 01',
  linhas: [
    L(57, n('1.')), L(57, n('Altera o item 1 da ICPC 01')),
    L(57, n('1. Referências:'), s('ICPC 17 – Contratos de Concessão: Evidenciação')),
    L(57, n('2. Dados em'), x('XXXXX de 2025'), s('XXXXX de 2025 e regra antiga')),
    L(58, n('3. A entidade'), x('deve aplicar o método antigo'), n('ao contrato.')),
  ],
};

test('auditar: aponta o sublinhado que falta (caso real do lote 1 da ICPC 01)', () => {
  const md = '1. Referências: CPC 04.\n\n2. Dados em 10 de outubro de 2025 e regra antiga\n\n3. A entidade <del>deve aplicar o método antigo</del> ao contrato.';
  assert.deepEqual(auditar(secaoIcpc01, md).map((a) => [a.tipo, a.texto]), [['falta', 'icpc 17 contratos de concessão evidenciação']]);
});

test('auditar: passa quando tudo foi incorporado; "XXXXX de 2025" vira a data sem repetir o ano', () => {
  const md = '1. Referências: ICPC 17 – Contratos de Concessão: Evidenciação. (Incluído pela Revisão de Pronunciamentos Técnicos nº 28)\n\n2. Dados em 10 de outubro de 2025 e regra antiga\n\n3. A entidade <del>deve aplicar o método antigo</del> ao contrato.';
  assert.deepEqual(auditar(secaoIcpc01, md), []);
});

test('auditar: tachado que continua em vigor no mesmo contexto', () => {
  const md = '1. Referências: ICPC 17 – Contratos de Concessão: Evidenciação\n\n2. Dados em 10 de outubro de 2025 e regra antiga\n\n3. A entidade deve aplicar o método antigo ao contrato.';
  assert.deepEqual(auditar(secaoIcpc01, md).map((a) => a.tipo), ['em-vigor']);
});

test('auditar: a nota "(Incluído pela Revisão…)" não conta como texto em vigor', () => {
  const secao = { nome: 'CPC 01', linhas: [L(1, n('1.')), L(1, n('Inclui o item 2 no CPC 01')), L(1, s('pela Revisão de Pronunciamentos Técnicos nº 28'))] };
  assert.equal(auditar(secao, '2. Texto. (Incluído pela Revisão de Pronunciamentos Técnicos nº 28)').length, 1);
});

// ---------- a auditoria lê as palavras pela regra do repositório (a mesma do verificador de fidelidade) ----------

test('auditar: "%" e número com separador contam como o verificador conta', () => {
  const secao = { nome: 'CPC 01', linhas: [L(1, n('1.')), L(1, n('Altera o item 5 do CPC 01')), L(1, n('5. A taxa'), s('passa a ser de 10% ao ano sobre R$ 1.000,50 do saldo'))] };
  assert.deepEqual(auditar(secao, '5. A taxa passa a ser de 10% ao ano sobre R$ 1.000,50 do saldo. (Alterado pela Revisão de Pronunciamentos Técnicos nº 28)'), []);
  const semPorcento = auditar(secao, '5. A taxa passa a ser de 10 ao ano sobre R$ 1.000,50 do saldo.');
  assert.deepEqual(semPorcento.map((a) => a.texto), ['%'], 'o "%" que sumiu do texto em vigor é falta');
  const numeroPartido = auditar(secao, '5. A taxa passa a ser de 10% ao ano sobre R$ 1.000 50 do saldo.');
  assert.ok(numeroPartido.some((a) => a.texto.includes('1.000,50')), JSON.stringify(numeroPartido));
});

// ---------- leitura das marcas sobre o port de PDF (páginas montadas à mão, sem PDF) ----------

test('marcasDasPaginas: sublinhado entra, tachado sai, borda de tabela não é sublinhado', async () => {
  const { marcasDasPaginas } = await import('./marcas-revisao.mjs');
  const { imagemComRetangulos } = await import('./repo-falso.mjs');
  const w = (texto, x0, x1, y0 = 10, y1 = 30) => ({ texto, x0, x1, y0, y1 });
  // linha 1: "texto novo velho" (novo sublinhado, velho tachado); linha 2: "Objetivo" com borda de tabela até a margem
  const paginas = [
    {
      numero: 3,
      linhas: [[w('texto', 10, 50), w('novo', 60, 100), w('velho', 110, 160)], [w('Objetivo', 10, 80, 50, 70)]],
      imagem: () => imagemComRetangulos(300, 100, [[60, 32, 100, 32], [110, 20, 160, 21], [0, 72, 299, 72]]),
    },
  ];
  const linhas = marcasDasPaginas(paginas, { tudo: true });
  assert.deepEqual(linhas.map((l) => [l.pagina, l.texto]), [[3, 'texto {+novo+} [-velho-]'], [3, 'Objetivo']]);
  assert.deepEqual(marcasDasPaginas(paginas).map((l) => l.texto), ['texto {+novo+} [-velho-]'], 'sem tudo: só linhas com marca');
  assert.deepEqual(linhas[0].palavras.map((p) => p.marca), [null, 'sublinhada', 'tachada']);
});

test('marcasDasPaginas: palavra com risco no meio e traço embaixo é tachada (o tachado vence)', async () => {
  const { marcasDasPaginas } = await import('./marcas-revisao.mjs');
  const { imagemComRetangulos } = await import('./repo-falso.mjs');
  const paginas = [{ numero: 1, linhas: [[{ texto: 'ambos', x0: 60, x1: 100, y0: 10, y1: 30 }]], imagem: () => imagemComRetangulos(300, 100, [[60, 20, 100, 21], [60, 32, 100, 32]]) }];
  assert.deepEqual(marcasDasPaginas(paginas)[0].palavras.map((p) => p.marca), ['tachada']);
});

test('semPontuacaoFinal: item alterado sem ponto no fim é apontado; "; e", referência e tachado passam', () => {
  const N = '(Alterado pela Revisão de Pronunciamentos Técnicos nº 28)';
  const md = [`20A. Conciliação das atividades operacionais ${N}`, `(f) pagamentos; e ${N}`, `- CPC 51 - Apresentação ${N}`,
    `<del>20A. Antigo</del>`, `20B. Termina bem. ${N}`, `(c) alínea (vide CPC 51) ${N}`].join('\n');
  assert.deepEqual(semPontuacaoFinal(md).map((a) => a.linha), [1]);
});
