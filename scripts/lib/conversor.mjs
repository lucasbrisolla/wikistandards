// Restos do conversor (Docling) que o site mostra como defeito e que têm padrão fixo: cada regra acha as linhas
// (base 0) que o casam. O lint usa `restosDoConversor`; a mensagem de cada regra diz o conserto.

const SEM_TAG = (l) => l.replace(/<\/?del>/g, '').trim();

/** @type {Record<string, { achar: (linhas: string[]) => number[], msg: (n: number) => string, defeito: boolean }>} */
export const restosDoConversor = {
  // "&amp;", "&gt;": o conversor escapou o caractere; no site aparece o texto da entidade
  'entidade-html': {
    achar: (L) => idx(L, (l) => /&(?:amp|gt|lt|quot|nbsp|#\d+);/.test(l)),
    msg: (n) => `${n} linha(s) com entidade HTML ("&amp;", "&gt;"): troque pelo caractere`,
    defeito: true,
  },
  // "$$$ 1.100 ÷ 500 = $ 2,20$$": fórmula que o conversor embrulhou como LaTeX
  'latex-solto': {
    achar: (L) => idx(L, (l) => /\$\$/.test(l)),
    msg: (n) => `${n} linha(s) com "$$" do LaTeX do conversor: deixe só o texto do PDF`,
    defeito: true,
  },
  // glifo de uso privado (marcador de lista do Word, "" U+F0B7): o PDF mostra uma bolinha, o texto não tem palavra
  'caractere-do-conversor': {
    achar: (L) => idx(L, (l) => /[-]/.test(l)),
    msg: (n) => `${n} linha(s) com caractere de uso privado (U+F0B7 e afins): tire, e faça da linha uma alínea ou item de lista`,
    defeito: true,
  },
  // chamada de nota que virou linha própria: "46" sozinho entre linhas em branco
  'sobrescrito-solto': {
    achar: (L) => idx(L, (l, i) => /^\d{1,2}$/.test(l) && L[i - 1] === '' && L[i + 1] === ''),
    msg: (n) => `${n} linha(s) só com número (chamada de nota solta): junte à palavra de origem como <sup>N</sup>`,
    defeito: true,
  },
  // título que é pedaço de frase partida na quebra de página: "## ser utilizado; ou", "## consolidados."
  'titulo-fragmento': {
    achar: (L) =>
      idx(L, (l) => {
        const m = /^#{2,6} (.*)$/.exec(l);
        if (!m) return false;
        const t = SEM_TAG(m[1]);
        return /[;,]$/.test(t) || (/^[a-zà-ú]/.test(t) && /[.;]/.test(t));
      }),
    msg: (n) => `${n} título(s) que parece(m) pedaço de frase partida (termina em ; ou , ; ou começa em minúscula e tem . ou ;): emende no parágrafo de cima`,
    defeito: true,
  },
  // número que o conversor inventou na frente de um item: "5. 4A Este…" ou "- 5." sozinho na linha
  'numero-inventado': {
    achar: (L) => idx(L, (l) => /^\d+\. \d+[A-Z]{1,2}\s/.test(l) || /^- \d+[A-Z]*\.$/.test(l)),
    msg: (n) => `${n} linha(s) com número de lista inventado ("5. 4A Este…", "- 5."): deixe só o rótulo do item`,
    defeito: true,
  },
  // item de número puro sem ponto virou lista: "- 103 A Revisão…", "- 1 Um plano…"
  'item-sem-ponto-em-lista': {
    achar: (L) => idx(L, (l) => /^- (?:<del>)?\d+ [A-ZÀ-Ú]/.test(l)),
    msg: (n) => `${n} item(ns) sem ponto como lista ("- 103 A Revisão…"): tire o marcador e separe com linha em branco`,
    defeito: true,
  },
  // nota da Revisão dentro do <del>: a regra do projeto é nota fora (só o texto antigo é riscado). Aviso, não erro:
  // normas antigas ainda têm o padrão.
  'nota-dentro-do-del': {
    achar: (L) => idx(L, (l) => /\((?:Eliminad|Incluíd|Alterad)[oa]s? pela [^)]*\)<\/del>/.test(l)),
    msg: (n) => `${n} linha(s) com a nota da Revisão dentro do <del>: ponha o </del> antes da nota`,
    defeito: false,
  },
};

function idx(linhas, pred) {
  return linhas.flatMap((l, i) => (pred(l, i) ? [i] : []));
}
