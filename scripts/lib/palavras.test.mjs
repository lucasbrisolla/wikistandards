import assert from 'node:assert/strict';
import { test } from 'node:test';
import { compararPalavras, palavrasDe } from './palavras.mjs';

const mesmasPalavras = (a, b) => assert.deepEqual(palavrasDe(a), palavrasDe(b));

test('sintaxe de Markdown, tags HTML, comentários e espaços não mudam as palavras', () => {
  const puro = 'Objetivo da norma conforme o item 5 e o texto abaixo';
  const marcado = [
    '## Objetivo',
    '',
    '<div class="standard-header">',
    '  <h1 class="standard-title">da</h1>',
    '</div>',
    '- **norma**   conforme   o\titem 5 <!-- image --> e o `texto` abaixo',
  ].join('\n');
  // "da" aparece no HTML: é texto de verdade (conteúdo do h1), então precisa estar nos dois lados
  assert.deepEqual(palavrasDe(marcado), ['objetivo', 'da', 'norma', 'conforme', 'o', 'item', '5', 'e', 'o', 'texto', 'abaixo']);
  assert.deepEqual(palavrasDe(puro), ['objetivo', 'da', 'norma', 'conforme', 'o', 'item', '5', 'e', 'o', 'texto', 'abaixo']);
});

test('tachado <del> e quebras de linha não mudam as palavras', () => {
  mesmasPalavras('o valor <del>antigo</del>\nnovo', 'o valor antigo novo');
  mesmasPalavras('linha um\n\n\nlinha dois', 'linha um linha dois');
});

test('link mantém o texto e descarta o destino; imagem some inteira', () => {
  mesmasPalavras('veja o [CPC 06](/normas/CPCs/CPC_06) agora', 'veja o CPC 06 agora');
  mesmasPalavras('antes ![fluxograma da conversibilidade](assets/fluxo.png) depois', 'antes depois');
  mesmasPalavras('ver [NBC TG 06(R3)](/normas/NBC_TG/NBCTG06\\(R3\\)) aqui', 'ver NBC TG 06(R3) aqui');
});

test('"a < b" não é tag HTML', () => {
  assert.deepEqual(palavrasDe('se a < b e c > d'), ['se', 'a', 'b', 'e', 'c', 'd']);
});

test('escapes de barra invertida do Markdown somem', () => {
  mesmasPalavras('valor \\(R\\$ 10\\) e \\*nota\\*', 'valor (R$ 10) e nota');
});

test('maiúsculas não importam, acentos importam', () => {
  mesmasPalavras('APRESENTAÇÃO DE TRANSAÇÃO', 'Apresentação de transação');
  assert.notDeepEqual(palavrasDe('ás'), palavrasDe('às'));
});

test('ligaduras Unicode são normalizadas', () => {
  mesmasPalavras('ﬁnanceiro e ﬂuxo', 'financeiro e fluxo');
});

test('número com decimal, milhar ou fração é uma palavra; "%" e "$" são palavras próprias', () => {
  assert.deepEqual(palavrasDe('1,5%'), ['1,5', '%']);
  assert.deepEqual(palavrasDe('1.000,50'), ['1.000,50']);
  assert.deepEqual(palavrasDe('3/4'), ['3/4']);
  assert.deepEqual(palavrasDe('item 15A e 60C'), ['item', '15a', 'e', '60c']);
  mesmasPalavras('10%', '10 %');
});

test('barra e ponto entre letras separam palavras; hífen e hífen-opcional também', () => {
  assert.deepEqual(palavrasDe('e/ou'), ['e', 'ou']);
  assert.deepEqual(palavrasDe('item.Texto'), ['item', 'texto']);
  assert.deepEqual(palavrasDe('auto-aplicável'), ['auto', 'aplicável']);
  assert.deepEqual(palavrasDe('conver­são'), ['conver', 'são']);
});

test('textos que só diferem em formatação são iguais, com similaridade 1', () => {
  const r = compararPalavras('## Título\n\n- (a) **item** um', 'Título (a) item   um');
  assert.equal(r.iguais, true);
  assert.equal(r.similaridade, 1);
  assert.deepEqual(r.diferencas, []);
});

test('uma palavra trocada é reportada com posição e contexto', () => {
  const r = compararPalavras(
    'as perdas devem ser contabilizados na baixa parcial da entidade',
    'as perdas devem ser contabilizadas na baixa parcial da entidade',
    { contexto: 3 },
  );
  assert.equal(r.iguais, false);
  assert.equal(r.diferencas.length, 1);
  const [d] = r.diferencas;
  assert.equal(d.tipo, 'trocado');
  assert.deepEqual(d.antes, ['contabilizados']);
  assert.deepEqual(d.depois, ['contabilizadas']);
  assert.equal(d.posicaoAntes, 4);
  assert.deepEqual(d.contexto.antes, ['perdas', 'devem', 'ser']);
  assert.deepEqual(d.contexto.depois, ['na', 'baixa', 'parcial']);
});

test('palavra removida e palavra acrescentada são reportadas com o tipo certo', () => {
  const removida = compararPalavras('a entidade pode manter atividades', 'a entidade manter atividades');
  assert.equal(removida.diferencas.length, 1);
  assert.equal(removida.diferencas[0].tipo, 'removido');
  assert.deepEqual(removida.diferencas[0].antes, ['pode']);

  const acrescentada = compararPalavras('a entidade manter atividades', 'a entidade deve manter atividades');
  assert.equal(acrescentada.diferencas.length, 1);
  assert.equal(acrescentada.diferencas[0].tipo, 'adicionado');
  assert.deepEqual(acrescentada.diferencas[0].depois, ['deve']);
});

test('várias diferenças separadas viram várias entradas, em ordem', () => {
  const r = compararPalavras('um dois tres quatro cinco seis sete oito', 'um 2 tres quatro cinco seis sete 8');
  assert.deepEqual(
    r.diferencas.map((d) => [d.tipo, d.antes.join(' '), d.depois.join(' ')]),
    [
      ['trocado', 'dois', '2'],
      ['trocado', 'oito', '8'],
    ],
  );
});

test('textos radicalmente diferentes, acima de maxD, vêm truncados e nunca como iguais', () => {
  const a = Array.from({ length: 50 }, (_, i) => `a${i}`).join(' ');
  const b = Array.from({ length: 50 }, (_, i) => `b${i}`).join(' ');
  const r = compararPalavras(a, b, { maxD: 10 });
  assert.equal(r.iguais, false);
  assert.equal(r.truncado, true);
});

test('texto vazio contra texto vazio é igual', () => {
  assert.equal(compararPalavras('', '').iguais, true);
  assert.equal(compararPalavras('', '<!-- só comentário -->').iguais, true);
});

test('uma edição pequena em texto de 200 mil palavras é rápida', () => {
  const base = Array.from({ length: 200_000 }, (_, i) => `p${i % 977}`);
  const editado = base.slice();
  editado[123_456] = 'trocada';
  const inicio = performance.now();
  const r = compararPalavras(base.join(' '), editado.join(' '));
  const ms = performance.now() - inicio;
  assert.equal(r.diferencas.length, 1);
  assert.equal(r.diferencas[0].posicaoAntes, 123_456);
  assert.ok(ms < 3000, `levou ${Math.round(ms)} ms`);
});

// ---------- o diff confere com uma implementação ingênua ----------

function mulberry32(semente) {
  let s = semente >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Tamanho da maior subsequência comum, por programação dinâmica (só para listas pequenas). */
function lcs(a, b) {
  const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
  }
  return dp[a.length][b.length];
}

test('aleatório: aplicar as diferenças a "antes" reconstrói "depois" e a similaridade bate com a LCS', () => {
  const sorteio = mulberry32(2026);
  const vocabulario = ['a', 'b', 'c', 'd', 'e', 'f', 'g'];
  for (let rodada = 0; rodada < 400; rodada += 1) {
    const tamA = Math.floor(sorteio() * 14);
    const tamB = Math.floor(sorteio() * 14);
    const A = Array.from({ length: tamA }, () => vocabulario[Math.floor(sorteio() * vocabulario.length)]);
    const B = Array.from({ length: tamB }, () => vocabulario[Math.floor(sorteio() * vocabulario.length)]);
    const r = compararPalavras(A.join(' '), B.join(' '));

    // reconstrução: percorre as diferenças em ordem, copiando o que está entre elas
    const refeito = [];
    let cursor = 0;
    for (const d of r.diferencas) {
      refeito.push(...A.slice(cursor, d.posicaoAntes), ...d.depois);
      cursor = d.posicaoAntes + d.antes.length;
    }
    refeito.push(...A.slice(cursor));
    assert.deepEqual(refeito, B, `rodada ${rodada}: A=${A.join(' ')} B=${B.join(' ')}`);

    // as duas posições apontam para o trecho certo, cada uma no seu texto
    for (const d of r.diferencas) {
      assert.deepEqual(A.slice(d.posicaoAntes, d.posicaoAntes + d.antes.length), d.antes, `rodada ${rodada}: posicaoAntes errada`);
      assert.deepEqual(B.slice(d.posicaoDepois, d.posicaoDepois + d.depois.length), d.depois, `rodada ${rodada}: posicaoDepois errada`);
    }

    const esperada = A.length + B.length ? (2 * lcs(A, B)) / (A.length + B.length) : 1;
    assert.ok(Math.abs(r.similaridade - esperada) < 1e-9, `rodada ${rodada}: similaridade ${r.similaridade} contra ${esperada}`);
    assert.equal(r.iguais, A.join(' ') === B.join(' '));
  }
});

test('exemplos de referência (palavras.exemplos.json, compartilhado com as ferramentas): a regra devolve exatamente as palavras', async () => {
  const { readFileSync } = await import('node:fs');
  const { exemplos } = JSON.parse(readFileSync(new URL('./palavras.exemplos.json', import.meta.url), 'utf8'));
  assert.ok(exemplos.length >= 10);
  for (const { texto, palavras } of exemplos) assert.deepEqual(palavrasDe(texto), palavras, texto);
});
