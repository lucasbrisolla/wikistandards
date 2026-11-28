import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { avaliarGuarda, descreverDiferenca } from './guarda.mjs';

const CLI = fileURLToPath(new URL('../guardar-palavras.mjs', import.meta.url));

const ORIGINAL = [
  'COMITÊ DE PRONUNCIAMENTOS CONTÁBEIS',
  '',
  'Objetivo',
  '',
  '1. A entidade deve aplicar este texto nos casos de alcance.',
  '2. (a) o primeiro requisito é obrigatório;',
  '3. (b) o segundo requisito também.',
].join('\n');

// ---------- núcleo ----------

test('editar só a formatação passa: título, lista, quebra de linha, ênfase e tags', () => {
  const editado = [
    '<div class="standard-header"><h1>Comitê de Pronunciamentos Contábeis</h1></div>',
    '',
    '## Objetivo',
    '',
    '1. A entidade   deve aplicar este',
    '   texto nos casos de **alcance**.',
    '2. (a) o primeiro requisito é obrigatório;',
    '3. (b) o segundo requisito também.',
  ].join('\n');
  const r = avaliarGuarda(ORIGINAL, editado);
  assert.equal(r.aprovado, true);
  assert.deepEqual(r.reprovadas, []);
});

test('os números dos itens são palavras do texto: tirá-los reprova', () => {
  const semNumeros = ORIGINAL.replace('1. A entidade', '- A entidade').replace('2. (a)', '- (a)').replace('3. (b)', '- (b)');
  const r = avaliarGuarda(ORIGINAL, semNumeros);
  assert.equal(r.aprovado, false);
  assert.deepEqual(r.reprovadas.flatMap((d) => d.antes).sort(), ['1', '2', '3']);
});

test('trocar uma palavra reprova e mostra o antes, o depois e o contexto', () => {
  const r = avaliarGuarda(ORIGINAL, ORIGINAL.replace('deve aplicar', 'pode aplicar'));
  assert.equal(r.aprovado, false);
  assert.equal(r.reprovadas.length, 1);
  assert.equal(r.reprovadas[0].tipo, 'trocado');
  assert.deepEqual(r.reprovadas[0].antes, ['deve']);
  assert.deepEqual(r.reprovadas[0].depois, ['pode']);
  assert.match(descreverDiferenca(r.reprovadas[0]), /deve → pode[\s\S]*entidade/);
});

test('remover ou acrescentar palavra reprova', () => {
  assert.equal(avaliarGuarda(ORIGINAL, ORIGINAL.replace('também.', '.')).aprovado, false);
  assert.equal(avaliarGuarda(ORIGINAL, ORIGINAL.replace('segundo', 'segundo novo')).aprovado, false);
});

const COM_BLOCO = `Título da norma\nTermos de uso\n${'Este material pertence à fundação e não pode ser reproduzido sem autorização. '.repeat(4)}\nObjetivo texto.`;
const SEM_BLOCO = 'Título da norma\nObjetivo texto.';

test('remoção de bloco DECLARADA é permitida; sem declarar, reprova', () => {
  assert.equal(avaliarGuarda(COM_BLOCO, SEM_BLOCO).aprovado, false);

  const r = avaliarGuarda(COM_BLOCO, SEM_BLOCO, { remocoesDeclaradas: ['Termos de uso'] });
  assert.equal(r.aprovado, true);
  assert.equal(r.permitidas.length, 1);
});

test('declarar "Notice" não permite remover "Termos de uso"', () => {
  assert.equal(avaliarGuarda(COM_BLOCO, SEM_BLOCO, { remocoesDeclaradas: ['Notice'] }).aprovado, false);
});

test('a remoção declarada não desculpa outra mudança na mesma norma', () => {
  const editado = SEM_BLOCO.replace('texto', 'conteúdo');
  const r = avaliarGuarda(COM_BLOCO, editado, { remocoesDeclaradas: ['Termos de uso'] });
  assert.equal(r.aprovado, false);
  assert.equal(r.permitidas.length, 1);
  assert.equal(r.reprovadas.length, 1);
  assert.deepEqual(r.reprovadas[0].depois, ['conteúdo']);
});

test('uma remoção declarada só vale como REMOÇÃO: acrescentar o bloco reprova', () => {
  assert.equal(avaliarGuarda(SEM_BLOCO, COM_BLOCO, { remocoesDeclaradas: ['Termos de uso'] }).aprovado, false);
});

test('trocar o bloco declarado por outro texto NÃO é remoção pura: reprova', () => {
  const trocado = 'Título da norma\nTexto novo escrito no lugar do bloco inteiro.\nObjetivo texto.';
  const r = avaliarGuarda(COM_BLOCO, trocado, { remocoesDeclaradas: ['Termos de uso'] });
  assert.equal(r.aprovado, false);
  assert.equal(r.permitidas.length, 0);
});

// ---------- linha de comando, em um repositório git de verdade ----------

// Dentro de um hook, o git exporta GIT_DIR, GIT_INDEX_FILE etc.; sem limpar, estes testes mexeriam
// no repositório de quem os executa em vez de no repositório temporário.
const ambienteLimpo = () => Object.fromEntries(Object.entries(process.env).filter(([nome]) => !nome.startsWith('GIT_')));

function git(raiz, ...args) {
  const r = spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgsign=false', ...args], {
    cwd: raiz,
    encoding: 'utf8',
    env: ambienteLimpo(),
  });
  assert.equal(r.status, 0, r.stderr);
}

function repositorio(conteudo = ORIGINAL) {
  const raiz = mkdtempSync(join(tmpdir(), 'guarda-'));
  git(raiz, 'init', '-q');
  mkdirSync(join(raiz, 'normas', 'CPCs'), { recursive: true });
  const arquivo = join(raiz, 'normas', 'CPCs', 'CPC_99.md');
  writeFileSync(arquivo, conteudo);
  git(raiz, 'add', '.');
  git(raiz, 'commit', '-q', '-m', 'base');
  return { raiz, arquivo };
}

const rodar = (raiz, ...args) => spawnSync('node', [CLI, ...args], { cwd: raiz, encoding: 'utf8', env: ambienteLimpo() });

test('CLI: sem alterações, nada a conferir (código 0)', () => {
  const { raiz } = repositorio();
  const r = rodar(raiz);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /Nenhuma norma alterada/);
});

test('CLI: edição só de formatação passa (0); troca de palavra reprova (1) com o contexto', () => {
  const { raiz, arquivo } = repositorio();

  writeFileSync(arquivo, ORIGINAL.replace('Objetivo', '## Objetivo').replace('1. A entidade', '1.  A  entidade'));
  const formato = rodar(raiz);
  assert.equal(formato.status, 0, formato.stdout);
  assert.match(formato.stdout, /✔ .*CPC_99\.md: nenhuma palavra mudou/);

  writeFileSync(arquivo, ORIGINAL.replace('deve aplicar', 'pode aplicar'));
  const troca = rodar(raiz);
  assert.equal(troca.status, 1);
  assert.match(troca.stdout, /✖ .*CPC_99\.md: 1 mudança/);
  assert.match(troca.stdout, /deve → pode/);
});

test('CLI: remoção declarada passa; sem declarar reprova', () => {
  const { raiz, arquivo } = repositorio(COM_BLOCO);
  writeFileSync(arquivo, SEM_BLOCO);

  assert.equal(rodar(raiz).status, 1);
  const declarada = rodar(raiz, '--permitir-remocao', 'Termos de uso');
  assert.equal(declarada.status, 0, declarada.stdout);
  assert.match(declarada.stdout, /1 remoção\(ões\) declarada\(s\)/);
});

test('CLI: norma com acento no nome (CPC_LIQUIDAÇAO.md) também é conferida', () => {
  const { raiz } = repositorio();
  const acentuado = join(raiz, 'normas', 'CPCs', 'CPC_LIQUIDAÇAO.md');
  writeFileSync(acentuado, ORIGINAL);
  git(raiz, 'add', '.');
  git(raiz, 'commit', '-q', '-m', 'acento');
  writeFileSync(acentuado, ORIGINAL.replace('deve aplicar', 'pode aplicar'));
  const r = rodar(raiz);
  assert.equal(r.status, 1, r.stdout);
  assert.match(r.stdout, /✖ .*CPC_LIQUIDAÇAO\.md: 1 mudança/);
});

test('CLI: arquivo novo, sem versão no git, é ignorado', () => {
  const { raiz } = repositorio();
  writeFileSync(join(raiz, 'normas', 'CPCs', 'CPC_100.md'), 'novo');
  const r = rodar(raiz, 'normas/CPCs/CPC_100.md');
  assert.equal(r.status, 0);
  assert.match(r.stdout, /arquivo novo/);
});

test('CLI: a comparação pode ser contra outro commit (--ref)', () => {
  const { raiz, arquivo } = repositorio();
  writeFileSync(arquivo, ORIGINAL.replace('deve aplicar', 'pode aplicar'));
  git(raiz, 'commit', '-q', '-am', 'troca');

  assert.equal(rodar(raiz).status, 0, 'contra HEAD não há mais diferença');
  assert.equal(rodar(raiz, '--ref', 'HEAD~1').status, 1, 'contra o commit anterior a troca aparece');
});

test('CLI: fora de um repositório git, avisa e sai com 2', () => {
  const r = spawnSync('node', [CLI], { cwd: mkdtempSync(join(tmpdir(), 'sem-git-')), encoding: 'utf8', env: ambienteLimpo() });
  assert.equal(r.status, 2);
  assert.match(r.stderr, /repositório git/);
});
