// Ajudante de teste: um repositório wikistandards de mentira numa pasta temporária, com a biblioteca real
// (scripts/lib inteira, copiada do repositório de verdade) e o controle vazio. Copiar a pasta inteira evita que
// o teste quebre quando um módulo da biblioteca passa a importar outro.
import { cpSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { RAIZ_DO_SITE } from './repo.mjs';

/** Cria { raiz, site, pdfs }: `site` é o repositório falso (normas/CPCs, controle, scripts/lib), `pdfs` a pasta de PDFs. */
export function repoFalso(prefixo = 'repo-') {
  const raiz = mkdtempSync(join(tmpdir(), prefixo));
  const site = join(raiz, 'wikistandards');
  const pdfs = join(raiz, 'pdfs');
  for (const d of [join(site, 'normas', 'CPCs'), join(site, 'controle'), join(pdfs, 'CPCs')]) mkdirSync(d, { recursive: true });
  cpSync(join(RAIZ_DO_SITE, 'scripts', 'lib'), join(site, 'scripts', 'lib'), { recursive: true });
  writeFileSync(join(site, 'controle', 'revisoes.json'), '{}\n');
  return { raiz, site, pdfs };
}

/**
 * PDF mínimo de uma página com o texto dado (Helvetica 12, em x=20, linha de base y=100), para os testes que precisam
 * do poppler. `traco: [x0, x1]` desenha um risco no meio da altura das letras, de x0 a x1 (pontos), como um tachado.
 */
export const pdfMinimo = (texto, { traco } = {}) =>
  Buffer.from(
    `%PDF-1.1\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 300 200]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>endobj\n4 0 obj<</Length ${44 + texto.length + (traco ? 30 : 0)}>>stream\nBT /F1 12 Tf 20 100 Td (${texto}) Tj ET${traco ? `\n1 w ${traco[0]} 104 m ${traco[1]} 104 l S` : ''}\nendstream endobj\n5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF\n`,
  );

/** PDF de várias páginas: [{ texto, traco? }], cada uma como em pdfMinimo. */
export function pdfPaginas(paginas) {
  const objs = ['<</Type/Catalog/Pages 2 0 R>>', ''];
  const kids = [];
  const fonte = 3 + paginas.length * 2;
  paginas.forEach(({ texto, traco }, i) => {
    const pag = 3 + i * 2;
    const conteudo = `BT /F1 12 Tf 20 100 Td (${texto}) Tj ET${traco ? `\n1 w ${traco[0]} 104 m ${traco[1]} 104 l S` : ''}`;
    kids.push(`${pag} 0 R`);
    objs.push(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 300 200]/Contents ${pag + 1} 0 R/Resources<</Font<</F1 ${fonte} 0 R>>>>>>`);
    objs.push(`<</Length ${conteudo.length}>>stream\n${conteudo}\nendstream`);
  });
  objs[1] = `<</Type/Pages/Kids[${kids.join(' ')}]/Count ${paginas.length}>>`;
  objs.push('<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>');
  return Buffer.from(`%PDF-1.1\n${objs.map((o, i) => `${i + 1} 0 obj${o}endobj`).join('\n')}\ntrailer<</Root 1 0 R>>\n%%EOF\n`);
}

/** Imagem em cinza branca com retângulos pretos [x0, y0, x1, y1], no formato do port de PDF (lerPgm). */
export function imagemComRetangulos(largura, altura, escuros = []) {
  const px = new Uint8Array(largura * altura).fill(255);
  for (const [x0, y0, x1, y1] of escuros) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) px[y * largura + x] = 0;
  return { largura, altura, px };
}
