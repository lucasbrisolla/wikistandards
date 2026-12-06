// Teste de integração, SÓ LOCAL: o CPC 29 revisado (commit fixo) contra o PDF real.
// Exercita o que só aparece numa norma real: tabela antiga tachada lida coluna por coluna, número de
// página no meio dela (aceita) e o número do item seguinte movido na borda da tabela (2ª passada).
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { verificarFidelidade } from './fidelidade.mjs';
import { localizarPdf } from './fonte.mjs';
import { extrairPaginas } from './poppler.mjs';
import { RAIZ_DO_SITE } from './repo.mjs';

const COMMIT = '77cc67a';
const MD = join(RAIZ_DO_SITE, 'normas', 'CPCs', 'CPC_29.md');
const PDF = existsSync(MD) ? localizarPdf(MD) : null;
const pular = !PDF ? 'PDF do CPC 29 não encontrado (defina PDF_DIR)' : false;
const git = (...a) => execFileSync('git', a, { cwd: RAIZ_DO_SITE, encoding: 'utf8' });

test('CPC 29 revisado: zero divergência sem explicação contra o PDF, com as aceitas registradas', { skip: pular }, () => {
  const md = git('show', `${COMMIT}:normas/CPCs/CPC_29.md`);
  const estado = JSON.parse(git('show', `${COMMIT}:controle/revisoes.json`));
  const r = verificarFidelidade(extrairPaginas(PDF), md, { aceitas: estado.divergencias_aceitas['normas/CPCs/CPC_29.md'] });
  assert.equal(r.semExplicacao.length, 0, r.semExplicacao.map((d) => `p.${d.pagina} ${d.antes.join(' ')} → ${d.depois.join(' ')}`).join(' | '));
  assert.deepEqual(r.aceitasSemUso, []);
  assert.equal((md.match(/<del>/g) || []).length, 61);
});
