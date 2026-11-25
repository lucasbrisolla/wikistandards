import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { confirmarSemMudarPalavras, normalizar } from './normalizador.mjs';
import { compararPalavras } from './palavras.mjs';

const RAIZ = fileURLToPath(new URL('../..', import.meta.url));

function listarMarkdown(pasta) {
  return readdirSync(pasta).flatMap((nome) => {
    const caminho = join(pasta, nome);
    if (statSync(caminho).isDirectory()) return listarMarkdown(caminho);
    return nome.endsWith('.md') ? [caminho] : [];
  });
}

const n = (texto) => normalizar(texto).texto;

test('colapsa espaços duplicados em parágrafo, título e item de lista', () => {
  assert.equal(n('Uma  entidade   pode  manter'), 'Uma entidade pode manter');
  assert.equal(n('##  Objetivo  da  norma'), '## Objetivo da norma');
  assert.equal(n('- (a)  na  conversão  de  resultados'), '- (a) na conversão de resultados');
});

test('preserva a indentação do início e os espaços do fim da linha', () => {
  assert.equal(n('    - item  aninhado'), '    - item aninhado');
  assert.equal(n('linha com quebra forçada  '), 'linha com quebra forçada  ');
});

test('não toca em linhas de tabela', () => {
  const tabela = '| Sumário                | Item  |\n|------------------------|-------|\n| OBJETIVO               | 1 - 2 |';
  assert.equal(n(tabela), tabela);
});

test('não toca em blocos de código cercados', () => {
  const texto = 'antes  do  bloco\n```\ncódigo   com     alinhamento\n```\ndepois  do  bloco';
  assert.equal(n(texto), 'antes do bloco\n```\ncódigo   com     alinhamento\n```\ndepois do bloco');
  assert.equal(n('~~~\nx    y\n~~~'), '~~~\nx    y\n~~~');
});

test('não toca em código em linha nem em marcações HTML, mas colapsa o texto em volta', () => {
  assert.equal(n('veja  `a   b`  e  mais'), 'veja `a   b` e mais');
  assert.equal(n('<div class="standard-header"   id="x">'), '<div class="standard-header"   id="x">');
  assert.equal(n('<!--   image   -->'), '<!--   image   -->');
});

test('linhas de texto revogado (<del>) também são normalizadas', () => {
  assert.equal(n('<del>- (b)  na  conversão  de  resultados</del>'), '<del>- (b) na conversão de resultados</del>');
});

test('relata cada linha alterada, com número (a partir de 1), antes e depois', () => {
  const { alteracoes } = normalizar('limpa\ncom  duplo\n| t   | u |\nde  novo  aqui');
  assert.deepEqual(alteracoes, [
    { linha: 2, antes: 'com  duplo', depois: 'com duplo' },
    { linha: 4, antes: 'de  novo  aqui', depois: 'de novo aqui' },
  ]);
});

test('texto já limpo não muda e não gera alterações', () => {
  const limpo = '## Título\n\nTexto normal, sem ruído.\n\n| a | b |\n|---|---|';
  const r = normalizar(limpo);
  assert.equal(r.texto, limpo);
  assert.deepEqual(r.alteracoes, []);
});

test('idempotente: normalizar duas vezes dá o mesmo que uma', () => {
  const sujo = 'a  b\n- (a)  c   d\n```\nx    y\n```\n| t   | u |\n<del>e  f</del>';
  assert.equal(n(n(sujo)), n(sujo));
});

test('a trava de segurança recusa gravar se alguma palavra mudou', () => {
  assert.throws(() => confirmarSemMudarPalavras('a entidade deve', 'a entidade pode'), /mudaria palavras/);
  assert.doesNotThrow(() => confirmarSemMudarPalavras('a  entidade   deve', 'a entidade deve'));
});

// ---------- remoção de marcadores de imagem (ticket 06) ----------

const COM_MARCADORES = ['Texto da página um.', '', '<!-- image -->', '', 'Texto da página dois.', '', '<!-- image -->', '', 'Texto da página três.'].join('\n');

test('remove só os marcadores indicados, junto com a linha em branco que os segue', () => {
  const r = normalizar(COM_MARCADORES, { removerLinhas: new Set([3]) });
  assert.equal(r.texto, ['Texto da página um.', '', 'Texto da página dois.', '', '<!-- image -->', '', 'Texto da página três.'].join('\n'));
  assert.deepEqual(r.alteracoes, [{ linha: 3, antes: '<!-- image -->', depois: null, tipo: 'remocao' }]);
});

test('sem a opção, os marcadores ficam onde estão', () => {
  assert.equal(normalizar(COM_MARCADORES).texto, COM_MARCADORES);
});

test('remover todos os marcadores não deixa linhas em branco duplas', () => {
  const r = normalizar(COM_MARCADORES, { removerLinhas: new Set([3, 7]) });
  assert.equal(r.texto, 'Texto da página um.\n\nTexto da página dois.\n\nTexto da página três.');
});

test('marcadores consecutivos (logo + figura) saem juntos sem sobrar espaço', () => {
  const texto = 'Antes.\n\n<!-- image -->\n\n<!-- image -->\n\nDepois.';
  assert.equal(normalizar(texto, { removerLinhas: new Set([3, 5]) }).texto, 'Antes.\n\nDepois.');
  assert.equal(normalizar(texto, { removerLinhas: new Set([3]) }).texto, 'Antes.\n\n<!-- image -->\n\nDepois.');
});

test('marcador logo no início do arquivo sai sem deixar linha em branco na frente', () => {
  assert.equal(normalizar('<!-- image -->\n\n# Título\n\nTexto.', { removerLinhas: new Set([1]) }).texto, '# Título\n\nTexto.');
});

test('marcador colado ao texto (sem linhas em branco) sai sem mexer nas vizinhas', () => {
  assert.equal(normalizar('Antes.\n<!-- image -->\nDepois.', { removerLinhas: new Set([2]) }).texto, 'Antes.\nDepois.');
});

test('recusa remover uma linha que não é marcador de imagem, e não grava nada', () => {
  assert.throws(() => normalizar('Texto normativo.\n\n<!-- image -->', { removerLinhas: new Set([1]) }), /não é um marcador de imagem/);
});

test('a remoção de marcadores e a normalização de espaços acontecem juntas, e nenhuma palavra muda', () => {
  const texto = 'Uma  frase   com ruído.\n\n<!-- image -->\n\nOutra  frase.';
  const r = normalizar(texto, { removerLinhas: new Set([3]) });
  assert.equal(r.texto, 'Uma frase com ruído.\n\nOutra frase.');
  assert.equal(compararPalavras(texto, r.texto).iguais, true);
  assert.deepEqual(
    r.alteracoes.map((a) => [a.linha, a.tipo ?? 'espacos']),
    [
      [1, 'espacos'],
      [3, 'remocao'],
      [5, 'espacos'],
    ],
  );
});

test('corpus: remover TODOS os marcadores de imagem do acervo não muda nenhuma palavra', () => {
  for (const arquivo of listarMarkdown(join(RAIZ, 'normas'))) {
    const original = readFileSync(arquivo, 'utf8');
    const linhas = original.split('\n');
    const marcadores = new Set(linhas.flatMap((l, i) => (l.trim() === '<!-- image -->' ? [i + 1] : [])));
    if (!marcadores.size) continue;

    const { texto } = normalizar(original, { removerLinhas: marcadores });
    assert.ok(!texto.includes('<!-- image -->'), `${arquivo}: sobrou marcador`);
    assert.ok(compararPalavras(original, texto).iguais, `${arquivo}: mudou palavras`);
    assert.ok(!/\n{4,}/.test(texto) || /\n{4,}/.test(original), `${arquivo}: a remoção criou linhas em branco demais`);
  }
});

// ---------- o acervo inteiro ----------

test('corpus: em TODAS as normas, a sequência de palavras fica idêntica, o número de linhas também, e é idempotente', () => {
  const arquivos = listarMarkdown(join(RAIZ, 'normas'));
  assert.ok(arquivos.length >= 200, `só ${arquivos.length} normas encontradas`);

  for (const arquivo of arquivos) {
    const original = readFileSync(arquivo, 'utf8');
    const { texto } = normalizar(original);

    assert.equal(texto.split('\n').length, original.split('\n').length, `${arquivo}: mudou o número de linhas`);
    assert.equal(normalizar(texto).texto, texto, `${arquivo}: não é idempotente`);

    // linhas de tabela ficam exatamente como estavam
    const tabelas = (t) => t.split('\n').filter((l) => l.trim().startsWith('|'));
    assert.deepEqual(tabelas(texto), tabelas(original), `${arquivo}: alterou linha de tabela`);

    const r = compararPalavras(original, texto);
    assert.ok(r.iguais, `${arquivo}: mudou palavras (${r.diferencas[0]?.antes.join(' ')} → ${r.diferencas[0]?.depois.join(' ')})`);
  }
});

// ---------- piloto: CPC 02 ----------

test('piloto CPC 02: depois de normalizar não sobra espaço duplo no texto (fora de tabelas e trechos protegidos)', () => {
  const original = readFileSync(join(RAIZ, 'normas', 'CPCs', 'CPC_02.md'), 'utf8');
  const duplos = (t) => t.split('\n').filter((l) => !l.trim().startsWith('|') && /\S {2,}\S/.test(l)).length;
  const { texto, alteracoes } = normalizar(original);

  assert.ok(duplos(original) > 50, 'o CPC 02 deveria ter muitas linhas com espaço duplo');
  assert.equal(duplos(texto), 0);
  assert.equal(alteracoes.length, duplos(original));
});

// ---------- linha de comando ----------

test('linha de comando: por padrão só mostra o diff e NÃO grava; com --gravar grava', () => {
  const pasta = mkdtempSync(join(tmpdir(), 'normalizar-'));
  const arquivo = join(pasta, 'norma.md');
  const sujo = '## Objetivo\n\nTexto  com   ruído.\n';
  writeFileSync(arquivo, sujo);

  const cli = join(RAIZ, 'scripts', 'normalizar.mjs');
  const seco = spawnSync('node', [cli, arquivo], { encoding: 'utf8' });
  assert.equal(seco.status, 0);
  assert.match(seco.stdout, /1 linha\(s\) mudariam/);
  assert.match(seco.stdout, /Nada foi gravado/);
  assert.equal(readFileSync(arquivo, 'utf8'), sujo);

  const real = spawnSync('node', [cli, arquivo, '--gravar'], { encoding: 'utf8' });
  assert.equal(real.status, 0);
  assert.match(real.stdout, /nenhuma palavra mudou/);
  assert.equal(readFileSync(arquivo, 'utf8'), '## Objetivo\n\nTexto com ruído.\n');
});

test('linha de comando: arquivo inexistente falha com código diferente de zero', () => {
  const r = spawnSync('node', [join(RAIZ, 'scripts', 'normalizar.mjs'), '/caminho/que/nao/existe.md'], { encoding: 'utf8' });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /não encontrado/);
});
