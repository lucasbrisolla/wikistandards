import assert from 'node:assert/strict';
import { test } from 'node:test';
import { classificarMarcadores, formatarPlano, localizarMarcadores } from './marcadores.mjs';
import { parsearListaDeImagens } from './poppler.mjs';

const MARCADOR = '<!-- image -->';
const LOGO = { largura: 222, altura: 139 };
const FIGURA = { largura: 393, altura: 294 };

/** Texto sintético da página n, com palavras que só existem nela. */
const texto = (n) => `pagina${n} alfa${n} beta${n} gama${n} delta${n} epsilon${n} zeta${n} eta${n}`;
const paginasPdf = (total) => Array.from({ length: total }, (_, i) => texto(i + 1));

/** Markdown com os marcadores indicados: marcadoresAntes[n] = quantos marcadores antes da página n. */
function markdown(total, marcadoresAntes = {}) {
  const partes = [];
  for (let n = 1; n <= total; n += 1) {
    for (let k = 0; k < (marcadoresAntes[n] ?? 0); k += 1) partes.push(MARCADOR);
    partes.push(texto(n));
  }
  return partes.join('\n\n');
}

const logoEmTodas = (total) => Array.from({ length: total }, (_, i) => ({ pagina: i + 1, ...LOGO }));
const classes = (plano) => plano.marcadores.map((m) => m.classe);

test('um marcador de logo no começo de cada página, a partir da 2: todos logo; o logo da página 1 sem marcador é ignorado', () => {
  const plano = classificarMarcadores(paginasPdf(6), markdown(6, { 2: 1, 3: 1, 4: 1, 5: 1, 6: 1 }), logoEmTodas(6));
  assert.deepEqual(classes(plano), ['logo', 'logo', 'logo', 'logo', 'logo']);
  assert.deepEqual(plano.figuras, []);
  assert.deepEqual(plano.figurasSemMarcador, []);
  assert.deepEqual(plano.tamanhosDeLogo, [{ tamanho: '222x139', paginas: 6 }]);
});

test('dois marcadores seguidos numa fronteira (o logo da página anterior veio atrasado): os dois são logo', () => {
  // o caso do CPC 02: nenhum marcador antes da página 4 e dois antes da 5
  const plano = classificarMarcadores(paginasPdf(6), markdown(6, { 2: 1, 3: 1, 5: 2, 6: 1 }), logoEmTodas(6));
  assert.deepEqual(classes(plano), ['logo', 'logo', 'logo', 'logo', 'logo']);
});

test('logo e figura na mesma página: o primeiro marcador é o logo, o segundo é a figura, e a página da figura é apontada', () => {
  const imagens = [...logoEmTodas(6), { pagina: 3, ...FIGURA }];
  const plano = classificarMarcadores(paginasPdf(6), markdown(6, { 2: 1, 3: 2, 4: 1, 5: 1, 6: 1 }), imagens);
  assert.deepEqual(classes(plano), ['logo', 'logo', 'figura', 'logo', 'logo', 'logo']);
  assert.equal(plano.figuras.length, 1);
  assert.equal(plano.figuras[0].paginaDaImagem, 3);
  assert.equal(plano.figuras[0].imagem, '393x294');
  assert.deepEqual(plano.incertas, []);
});

test('figura do PDF sem nenhum marcador por perto no Markdown é denunciada, e os logos continuam logos', () => {
  // a figura está na página 4 e não há marcador nas páginas 3, 4 nem 5
  const imagens = [...logoEmTodas(6), { pagina: 4, ...FIGURA }];
  const plano = classificarMarcadores(paginasPdf(6), markdown(6, { 2: 1, 6: 1 }), imagens);
  assert.deepEqual(classes(plano), ['logo', 'logo']);
  assert.deepEqual(plano.figurasSemMarcador, [{ pagina: 4, tamanho: '393x294' }]);
});

test('com marcadores de menos, o que sobra de marcador na página da figura é tratado como a figura (e fica)', () => {
  const imagens = [...logoEmTodas(6), { pagina: 4, ...FIGURA }];
  const plano = classificarMarcadores(paginasPdf(6), markdown(6, { 2: 1, 3: 1, 4: 1, 5: 1, 6: 1 }), imagens);
  assert.deepEqual(classes(plano), ['logo', 'logo', 'figura', 'logo', 'logo']);
  assert.deepEqual(plano.figurasSemMarcador, []);
});

test('marcador sem nenhuma imagem do PDF por perto fica incerto, com o motivo', () => {
  const imagens = logoEmTodas(4); // só as páginas 1 a 4 têm imagem
  const plano = classificarMarcadores(paginasPdf(6), markdown(6, { 2: 1, 3: 1, 4: 1, 6: 1 }), imagens);
  assert.deepEqual(classes(plano), ['logo', 'logo', 'logo', 'incerta']);
  assert.match(plano.incertas[0].motivo, /nenhuma imagem do PDF/);
  assert.equal(plano.incertas[0].pagina, 6);
});

test('no empate entre logo e figura, o marcador é tratado como figura: errar mantendo é seguro', () => {
  // a página 3 tem logo e figura, mas só um marcador antes dela: não dá para saber de qual imagem ele é
  const imagens = [...logoEmTodas(6), { pagina: 3, ...FIGURA }];
  const plano = classificarMarcadores(paginasPdf(6), markdown(6, { 2: 1, 3: 1, 4: 1, 5: 1, 6: 1 }), imagens);
  // com um marcador por fronteira há folga para casar tudo como logo e denunciar a figura sem marcador;
  // e o empate (logo ou figura da página 3) tem de pender para a figura
  const imagensSemSobra = [{ pagina: 2, ...LOGO }, { pagina: 3, ...LOGO }, { pagina: 3, ...FIGURA }, { pagina: 4, ...LOGO }, { pagina: 5, ...LOGO }];
  const apertado = classificarMarcadores(paginasPdf(5), markdown(5, { 3: 1 }), imagensSemSobra);
  assert.equal(apertado.marcadores[0].classe, 'figura');
  assert.ok(plano.marcadores.every((m) => m.classe !== 'incerta'));
});

test('um tamanho de imagem que só aparece em poucas páginas não é logo', () => {
  const imagens = [...logoEmTodas(6), { pagina: 2, ...FIGURA }, { pagina: 5, ...FIGURA }];
  const plano = classificarMarcadores(paginasPdf(6), markdown(6, { 2: 2, 5: 2 }), imagens);
  assert.deepEqual(plano.tamanhosDeLogo, [{ tamanho: '222x139', paginas: 6 }]);
  assert.equal(plano.figuras.length, 2);
});

test('comparação truncada: nenhuma página é confiável, então todos os marcadores ficam incertos', () => {
  const diferente = Array.from({ length: 80 }, (_, i) => `outra${i}`).join(' ');
  const md = `${MARCADOR}\n\n${diferente}\n\n${MARCADOR}`;
  const plano = classificarMarcadores(paginasPdf(6), md, logoEmTodas(6), { maxD: 10 });
  assert.equal(plano.comparacaoTruncada, true);
  assert.deepEqual(classes(plano), ['incerta', 'incerta']);
  assert.match(plano.incertas[0].motivo, /truncada/);
  assert.deepEqual(plano.figurasSemMarcador, []);
});

test('a página do marcador sai certa mesmo quando o Markdown não tem um trecho que o PDF tem (bloco removido)', () => {
  const pdf = paginasPdf(6);
  pdf[0] = `Termos de uso ${'este material pertence à fundação e não pode ser reproduzido sem autorização. '.repeat(4)} ${pdf[0]}`;
  const plano = classificarMarcadores(pdf, markdown(6, { 2: 1, 3: 1 }), logoEmTodas(6));
  assert.deepEqual(plano.marcadores.map((m) => [m.pagina, m.classe]), [[2, 'logo'], [3, 'logo']]);
});

test('marcador no início do arquivo é da página 1', () => {
  const plano = classificarMarcadores(paginasPdf(6), `${MARCADOR}\n\n${markdown(6)}`, logoEmTodas(6));
  assert.deepEqual(plano.marcadores.map((m) => [m.linha, m.pagina, m.classe]), [[1, 1, 'logo']]);
});

test('localizarMarcadores acha só linhas que são um marcador, com o número da linha', () => {
  const md = `texto\n\n${MARCADOR}\n\ntexto com ${MARCADOR} no meio\n\n  ${MARCADOR}  \n`;
  assert.deepEqual(localizarMarcadores(md).map((m) => m.linha), [3, 7]);
});

test('o plano em texto diz quantos logos saem, quais figuras ficam e o que é incerto', () => {
  const imagens = [...logoEmTodas(6), { pagina: 3, ...FIGURA }];
  const plano = classificarMarcadores(paginasPdf(6), markdown(6, { 2: 1, 3: 2, 4: 1, 5: 1, 6: 1 }), imagens);
  const saida = formatarPlano(plano, { nome: 'NORMA X' });
  assert.match(saida, /NORMA X/);
  assert.match(saida, /nada será gravado sem --gravar/);
  assert.match(saida, /logos: 5 \(seriam removidos\) \| figuras: 1 \(permanecem\) \| incertos: 0/);
  assert.match(saida, /figura\s+linha \d+, página 3 \(393x294\)/);
});

// ---------- leitura da lista de imagens do poppler ----------

test('a lista de imagens do pdfimages é interpretada; máscaras de transparência não contam', () => {
  const saida = [
    'page   num  type   width height color comp bpc  enc interp  object ID x-ppi y-ppi size ratio',
    '--------------------------------------------------------------------------------------------',
    '   1     0 image     222   139  rgb     3   8  jpeg   yes       15  0   199   199 6445B 7.0%',
    '   1     1 smask     222   139  gray    1   8  image  no        16  0   199   199  900B 1.0%',
    '  22    21 image     393   294  rgb     3   8  image  no        83  0    96    96 13.8K 4.1%',
    '',
  ].join('\n');
  assert.deepEqual(parsearListaDeImagens(saida), [
    { pagina: 1, largura: 222, altura: 139 },
    { pagina: 22, largura: 393, altura: 294 },
  ]);
});
