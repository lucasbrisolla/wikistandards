// Adapter do poppler: o único lugar que chama pdftotext, pdftoppm e pdfimages. Entrega o texto por página e as
// páginas com a caixa de cada palavra e a imagem em cinza (port usado pela detecção de tachado e de sublinhado).
// Não tem regra de negócio; se a ferramenta faltar, diz claramente o que falta.

import { spawnSync } from 'node:child_process';

/** Roda um comando do poppler; sem ele instalado, erro claro. */
function rodar(comando, args, { binario = false } = {}) {
  const r = spawnSync(comando, args, { encoding: binario ? 'buffer' : 'utf8', maxBuffer: 512 * 1024 * 1024 });
  if (r.error?.code === 'ENOENT')
    throw new Error(`O poppler não está instalado: não encontrei o comando "${comando}". Instale o pacote poppler-utils (Fedora: sudo dnf install poppler-utils).`);
  if (r.error) throw r.error;
  if (r.status !== 0) throw new Error(`"${comando}" falhou: ${String(r.stderr).trim() || `código ${r.status}`}`);
  return r.stdout;
}

/** Lê um PGM binário (P5) de 8 bits. */
export function lerPgm(buf) {
  const cab = [];
  let i = 0;
  while (cab.length < 4) {
    while (/\s/.test(String.fromCharCode(buf[i]))) i++;
    if (buf[i] === 0x23) { while (buf[i] !== 0x0a) i++; continue; }
    let t = '';
    while (!/\s/.test(String.fromCharCode(buf[i]))) t += String.fromCharCode(buf[i++]);
    cab.push(t);
  }
  if (cab[0] !== 'P5' || Number(cab[3]) > 255) throw new Error('PGM inesperado');
  return { largura: Number(cab[1]), altura: Number(cab[2]), px: buf.subarray(i + 1) };
}

/** Palavras e linhas do `pdftotext -bbox-layout` (coordenadas em pontos). */
export function lerBbox(xhtml) {
  const paginas = [];
  for (const pag of xhtml.split('<page ').slice(1)) {
    const linhas = [];
    for (const lin of pag.split('<line ').slice(1)) {
      const palavras = [...lin.matchAll(/<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">([^<]*)<\/word>/g)].map((m) => ({
        x0: +m[1], y0: +m[2], x1: +m[3], y1: +m[4], texto: m[5].replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"'),
      }));
      if (palavras.length) linhas.push(palavras);
    }
    paginas.push(linhas);
  }
  return paginas;
}

/**
 * Port de PDF: as páginas `de` a `ate` (todas, sem `ate`), cada uma { numero, linhas, imagem }. As caixas das
 * palavras vêm em pixels da imagem (resolução `dpi`); `imagem()` gera o PGM da página só quando pedida.
 * `comandos` existe para testar a ausência do poppler.
 */
export function abrirPdf(caminhoPdf, { de = 1, ate, dpi = 100, comandos = {} } = {}) {
  const { texto = 'pdftotext', imagem = 'pdftoppm' } = comandos;
  const faixa = ['-f', String(de), ...(ate ? ['-l', String(ate)] : [])];
  const escala = dpi / 72;
  return lerBbox(rodar(texto, ['-bbox-layout', ...faixa, caminhoPdf, '-'])).map((linhas, k) => {
    const numero = de + k;
    let img;
    return {
      numero,
      linhas: linhas.map((l) => l.map((w) => ({ texto: w.texto, x0: w.x0 * escala, x1: w.x1 * escala, y0: w.y0 * escala, y1: w.y1 * escala }))),
      imagem: () => (img ??= lerPgm(rodar(imagem, ['-gray', '-r', String(dpi), '-f', String(numero), '-l', String(numero), caminhoPdf], { binario: true }))),
    };
  });
}



/**
 * Interpreta a saída de `pdfimages -list`: uma linha por imagem, com a página e o tamanho.
 * Só conta imagens de verdade (`image`); máscaras de transparência (`smask`, `mask`) não são figuras.
 * @returns {Array<{ pagina: number, largura: number, altura: number }>}
 */
export function parsearListaDeImagens(saida) {
  return saida
    .split('\n')
    .map((linha) => linha.trim().split(/\s+/))
    .filter((c) => /^\d+$/.test(c[0]) && /^\d+$/.test(c[1]) && c[2] === 'image')
    .map((c) => ({ pagina: Number(c[0]), largura: Number(c[3]), altura: Number(c[4]) }));
}

/** As imagens do PDF, na ordem em que o `pdfimages` as lista (página a página). */
export function listarImagens(caminhoPdf, { comando = 'pdfimages' } = {}) {
  const r = spawnSync(comando, ['-list', caminhoPdf], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (r.error?.code === 'ENOENT') {
    throw new Error(`O poppler não está instalado: não encontrei o comando "${comando}". Instale o pacote poppler-utils.`);
  }
  if (r.error) throw r.error;
  if (r.status !== 0) throw new Error(`"${comando}" falhou em ${caminhoPdf}: ${r.stderr.trim() || `código ${r.status}`}`);
  return parsearListaDeImagens(r.stdout);
}

/**
 * Texto de cada página do PDF (índice 0 = página 1), na ordem de leitura do `pdftotext`.
 *
 * @param {string} caminhoPdf
 * @param {{ comando?: string, de?: number, ate?: number }} [opcoes] `de`/`ate` limitam as páginas; `comando`
 *   existe para testar a ausência da ferramenta.
 */
export function extrairPaginas(caminhoPdf, { comando = 'pdftotext', de, ate } = {}) {
  const faixa = [...(de ? ['-f', String(de)] : []), ...(ate ? ['-l', String(ate)] : [])];
  const r = spawnSync(comando, [...faixa, caminhoPdf, '-'], { encoding: 'utf8', maxBuffer: 512 * 1024 * 1024 });

  if (r.error?.code === 'ENOENT') {
    throw new Error(
      `O poppler não está instalado: não encontrei o comando "${comando}". ` +
        'Instale o pacote poppler-utils (Fedora: sudo dnf install poppler-utils).',
    );
  }
  if (r.error) throw r.error;
  if (r.status !== 0) throw new Error(`"${comando}" falhou em ${caminhoPdf}: ${r.stderr.trim() || `código ${r.status}`}`);

  // o pdftotext separa as páginas com um avanço de formulário (\f) e termina o texto com um
  const paginas = r.stdout.split('\f');
  if (paginas.length > 1 && paginas[paginas.length - 1].trim() === '') paginas.pop();
  return paginas;
}
