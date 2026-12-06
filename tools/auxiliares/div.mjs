import { readFileSync, writeFileSync } from 'node:fs';
import { verificarFidelidade } from '../fidelidade.mjs';
import { extrairPaginas } from '../poppler.mjs';
const [n, pdf] = process.argv.slice(2);
const r = verificarFidelidade(extrairPaginas(`/home/lucas/Dropbox/Obsidian Vault/3. Arquivos/Wiki Standards/PDF/CPCs/${pdf}.pdf`), readFileSync(`/mnt/9618ecad-f1b2-4372-998c-efd159046c22/home/lucas/wikistandards/normas/CPCs/${n}.md`, 'utf8'));
const out = r.semExplicacao.map((d) => ({ p: d.pagina, t: d.tipo, antes: d.antes.join(' '), depois: d.depois.join(' ') }));
writeFileSync('/tmp/claude-1000/-home-lucas-Dropbox-Obsidian-Vault/c113b8f2-059d-4877-95b1-4f5547f7bbd5/scratchpad/div.json', JSON.stringify(out));
console.log(out.length);
