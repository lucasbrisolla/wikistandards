// Toda mutação de mutacoes/*.json tem de estar desarmada: o texto "de" aparece no arquivo.
// Uma rodada de mutar interrompida à força (kill -9) pode deixar o defeito plantado; este teste acusa
// antes que o resto da suíte trave ou passe por engano.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const aqui = dirname(fileURLToPath(import.meta.url));
for (const nome of readdirSync(join(aqui, 'mutacoes')).filter((f) => f.endsWith('.json'))) {
  const json = JSON.parse(readFileSync(join(aqui, 'mutacoes', nome), 'utf8'));
  const pasta = resolve(aqui, 'mutacoes', json.pasta ?? '.');
  test(`mutações desarmadas: ${nome}`, () => {
    for (const m of json.mutacoes) {
      const src = readFileSync(resolve(pasta, m.arquivo), 'utf8');
      assert.ok(src.includes(m.de), `"${m.nome}": o texto original sumiu de ${m.arquivo} (mutação plantada? rode git diff/restaure)`);
    }
  });
}
