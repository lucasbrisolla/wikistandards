// Teste de integração, SÓ LOCAL: usa o PDF real do CPC 02, que fica no Vault (fora do repositório).
// Sem o PDF ou sem o poppler, os testes são pulados.

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { verificarFidelidade } from './fidelidade.mjs';
import { classificarMarcadores } from './marcadores.mjs';
import { extrairPaginas, listarImagens } from './poppler.mjs';
import { confirmarSemMudarPalavras, normalizar, RAIZ_DO_SITE } from './repo.mjs';
import { localizarPdf } from './fonte.mjs';

const MD = join(RAIZ_DO_SITE, 'normas', 'CPCs', 'CPC_02.md');
const PDF = existsSync(MD) ? localizarPdf(MD) : null;
const pular = !PDF ? 'PDF do CPC 02 não encontrado (defina PDF_DIR)' : false;

const sha = (arquivo) => createHash('sha256').update(readFileSync(arquivo)).digest('hex');

// O CPC 02 de hoje já não tem marcadores (ticket 07): o plano é conferido contra a versão de antes,
// fixada num commit da `main`.
const COMMIT_COM_MARCADORES = '165bc05';
const versaoDoCommit = (commit) => execFileSync('git', ['show', `${commit}:normas/CPCs/CPC_02.md`], { cwd: RAIZ_DO_SITE, encoding: 'utf8' });
const versaoComMarcadores = () => versaoDoCommit(COMMIT_COM_MARCADORES);
// O CPC 02 continua sendo revisado; o resultado do ticket 07 se confere na versão em que ele foi feito.
const COMMIT_DO_TICKET_07 = '09ae078';

test('CPC 02: 25 logos saem, a figura da página 22 fica, ninguém é incerto e nenhuma palavra muda', { skip: pular }, () => {
  const antes = sha(MD);
  const original = versaoComMarcadores();
  const plano = classificarMarcadores(extrairPaginas(PDF), original, listarImagens(PDF));

  assert.equal(plano.marcadores.length, 26);
  assert.equal(plano.logos.length, 25);
  assert.equal(plano.figuras.length, 1);
  assert.equal(plano.figuras[0].paginaDaImagem, 22);
  assert.equal(plano.figuras[0].imagem, '393x294');
  assert.equal(plano.incertas.length, 0);
  assert.deepEqual(plano.figurasSemMarcador, []);

  // o normalizador executa a decisão: sobra só o marcador da figura, e as palavras são as mesmas
  const { texto } = normalizar(original, { removerLinhas: new Set(plano.logos.map((l) => l.linha)) });
  assert.equal(texto.split('\n').filter((l) => l.trim() === '<!-- image -->').length, 1);
  assert.doesNotThrow(() => confirmarSemMudarPalavras(original, texto));

  // só mostrou o plano: o arquivo não mudou
  assert.equal(sha(MD), antes);
});

test('CPC 02 do ticket 07: sem marcador, com o fluxograma da página 22 no lugar dele e as mesmas palavras', { skip: pular }, () => {
  const atual = versaoDoCommit(COMMIT_DO_TICKET_07);
  assert.equal(atual.split('\n').filter((l) => l.trim() === '<!-- image -->').length, 0);
  const imagens = atual.split('\n').filter((l) => l.includes('](../../assets/cpc-02-a1-fluxograma.png)'));
  assert.equal(imagens.length, 1);
  assert.match(imagens[0], /^!\[Fluxograma de conversibilidade .{100,}\]/); // texto alternativo de verdade
  assert.ok(existsSync(join(RAIZ_DO_SITE, 'assets', 'cpc-02-a1-fluxograma.png')));
  // a figura vem logo depois do item A1, antes do título da Etapa I (ordem do PDF)
  const a1 = atual.indexOf('- A1 O objetivo do diagrama');
  const fig = atual.indexOf('cpc-02-a1-fluxograma.png');
  const etapa1 = atual.indexOf('#### Etapa I');
  assert.ok(a1 < fig && fig < etapa1);
  assert.doesNotThrow(() => confirmarSemMudarPalavras(versaoComMarcadores(), atual));
});

test('CPC 02: números esperados contra o PDF real', { skip: pular }, () => {
  const antes = sha(MD);
  const paginas = extrairPaginas(PDF);
  const r = verificarFidelidade(paginas, versaoDoCommit(COMMIT_DO_TICKET_07));

  assert.equal(r.paginas, 26);
  assert.ok(r.similaridade >= 0.97, `similaridade ${r.similaridade}`);

  // o bloco "Termos de uso" removido de propósito: cerca de 297 palavras, explicado
  assert.equal(r.explicadas.length, 1);
  assert.ok(r.palavrasExplicadas >= 250 && r.palavrasExplicadas <= 350, `${r.palavrasExplicadas} palavras explicadas`);

  // rodapé repetido nas 26 páginas é ignorado
  assert.ok(r.ignorados.some((c) => c.vezes === 26));

  // divergências conhecidas do CPC 02, que a edição deixou passar
  const trocas = r.semExplicacao.map((d) => `${d.antes.join(' ')}>${d.depois.join(' ')}`);
  assert.ok(trocas.includes('contabilizados>contabilizadas'), trocas.join(' | '));
  assert.ok(trocas.includes('controlada>control ada'), trocas.join(' | '));

  // as classes de defeito, no CPC 02 real
  const por = (classe) => r.semExplicacao.filter((d) => d.classe === classe);
  const partidas = por('palavra-partida').map((d) => `${d.reparo.de}>${d.reparo.para}`);
  assert.deepEqual(partidas.sort(), ['at é>até', 'control ada>controlada']);
  assert.ok(por('palavra-partida').every((d) => d.reparo.segura));
  assert.ok(por('alinea').length >= 2, 'as letras de alínea (c)/(d) contra (a)/(b) devem ser sinalizadas');
  assert.ok(por('troca').some((d) => d.antes[0] === 'contabilizados'));
  assert.ok(por('so-no-pdf').some((d) => d.antes.length >= 10), 'o trecho de 11 palavras perdido na quebra de página (p.11)');

  // o verificador nunca altera o Markdown
  assert.equal(sha(MD), antes);
});
