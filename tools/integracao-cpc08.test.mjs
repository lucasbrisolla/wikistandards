// Teste de integração, SÓ LOCAL: o CPC 08 revisado (commit fixo) contra o PDF real.
// Exercita tabelas que o PDF lê fora de ordem: coluna lida antes da legenda, duas tabelas vizinhas lidas
// juntas e o número do item seguinte no meio dos valores (folga e 2ª passada da regra de tabela).
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { verificarFidelidade } from './fidelidade.mjs';
import { localizarPdf } from './fonte.mjs';
import { extrairPaginas } from './poppler.mjs';
import { RAIZ_DO_SITE } from './repo.mjs';

const COMMIT = '7ffc026';
const MD = join(RAIZ_DO_SITE, 'normas', 'CPCs', 'CPC_08.md');
const PDF = existsSync(MD) ? localizarPdf(MD) : null;
const pular = !PDF ? 'PDF do CPC 08 não encontrado (defina PDF_DIR)' : false;
const git = (...a) => execFileSync('git', a, { cwd: RAIZ_DO_SITE, encoding: 'utf8' });

test('CPC 08 revisado: zero divergência sem explicação (tabelas lidas fora de ordem, tabelas vizinhas somadas, segunda passada)', { skip: pular }, () => {
  const md = git('show', `${COMMIT}:normas/CPCs/CPC_08.md`);
  const estado = JSON.parse(git('show', `${COMMIT}:controle/revisoes.json`));
  const r = verificarFidelidade(extrairPaginas(PDF), md, { aceitas: estado.divergencias_aceitas['normas/CPCs/CPC_08.md'] });
  assert.equal(r.semExplicacao.length, 0, r.semExplicacao.map((d) => `p.${d.pagina} ${d.antes.join(' ')} → ${d.depois.join(' ')}`).join(' | '));
  assert.deepEqual(r.aceitasSemUso, []);
});
