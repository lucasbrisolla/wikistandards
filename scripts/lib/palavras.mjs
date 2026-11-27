// Regra única do que é uma "palavra" do texto normativo, e comparação de sequências de palavras.
// Compartilhada pelo normalizador, pelo verificador de fidelidade e pelo guarda "nenhuma palavra mudou":
// as três ferramentas precisam concordar sobre o que conta como texto.
// Sem dependências externas (Node >= 18).
//
// A comparação é de PALAVRAS, não de formatação. Por isso, antes de comparar:
//   - somem sintaxe de Markdown (títulos, listas, tabelas, ênfase, links e imagens),
//     tags HTML (<del>, <div>...), comentários HTML e escapes de barra invertida;
//   - o texto é normalizado em Unicode (NFKC: ligaduras como "ﬁ" viram "fi") e comparado
//     sem distinção de maiúsculas (o sumário do PDF vem em caixa alta; o Markdown, não);
//   - ACENTOS são preservados: "ás" e "às" são palavras diferentes;
//   - hífen e hífen-opcional (U+00AD) separam palavras: "auto-aplicável" são duas palavras;
//   - número com separador decimal, de milhar ou de fração é UMA palavra ("1,5", "1.000", "3/4");
//   - "%" e "$" são palavras próprias, para "10%" e "10 %" serem iguais.

const PADRAO_PALAVRA = /[\p{L}\p{N}]+(?:(?<=\p{N})[.,/](?=\p{N})[\p{L}\p{N}]+)*|[%$]/gu;

/** Remove o que é sintaxe, deixando só o texto que o leitor lê. */
function removerSintaxe(texto) {
  return texto
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/!\[[^\]]*\]\((?:\\.|[^)])*\)/g, ' ') // imagem: o texto alternativo não é do texto normativo
    .replace(/\]\((?:\\.|[^)])*\)/g, ']') // destino de link: fica só o texto do link
    .replace(/<\/?[A-Za-z][^>]*>/g, ' ') // tags HTML; "a < b" não é tag
    .replace(/\\(?=[^\sA-Za-z0-9])/g, ''); // escapes do Markdown: \( \) \* ...
}

/** Palavras do texto, na ordem, já normalizadas. */
export function palavrasDe(texto) {
  const limpo = removerSintaxe(String(texto)).replace(/­/g, ' ').normalize('NFKC').toLocaleLowerCase('pt-BR');
  return limpo.match(PADRAO_PALAVRA) ?? [];
}

// ---------- comparação ----------

/**
 * Diff de Myers (O(ND)) entre duas listas. Devolve operações { tipo, de, ate } sobre A e B,
 * ou null se a distância passar de `maxD` (textos radicalmente diferentes).
 */
function myers(a, b, maxD) {
  const n = a.length;
  const m = b.length;
  const max = Math.min(n + m, maxD);
  const desloc = max + 1;
  const v = new Int32Array(2 * max + 3);
  const trilha = []; // trilha[d] = v logo depois da rodada d, só para k em [-d, d]
  let achou = -1;

  for (let d = 0; d <= max && achou < 0; d += 1) {
    for (let k = -d; k <= d; k += 2) {
      let x = k === -d || (k !== d && v[desloc + k - 1] < v[desloc + k + 1]) ? v[desloc + k + 1] : v[desloc + k - 1] + 1;
      let y = x - k;
      while (x < n && y < m && a[x] === b[y]) {
        x += 1;
        y += 1;
      }
      v[desloc + k] = x;
      if (x >= n && y >= m) {
        achou = d;
        break;
      }
    }
    trilha.push(v.slice(desloc - d - 1, desloc + d + 2));
  }
  if (achou < 0) return null;

  // volta pela trilha, montando as operações de trás para frente
  const ops = [];
  let x = n;
  let y = m;
  for (let d = achou; d > 0; d -= 1) {
    const anterior = trilha[d - 1]; // índice de k nesta cópia: k + (d - 1) + 1 = k + d
    const k = x - y;
    const veioDeCima = k === -d || (k !== d && anterior[k - 1 + d] < anterior[k + 1 + d]);
    const kAnt = veioDeCima ? k + 1 : k - 1;
    const xAnt = anterior[kAnt + d];
    const yAnt = xAnt - kAnt;
    while (x > xAnt && y > yAnt) {
      x -= 1;
      y -= 1;
      ops.push({ tipo: 'igual', de: x, ate: x + 1 });
    }
    if (veioDeCima) {
      y -= 1;
      ops.push({ tipo: 'adicionado', de: y, ate: y + 1 });
    } else {
      x -= 1;
      ops.push({ tipo: 'removido', de: x, ate: x + 1 });
    }
  }
  while (x > 0 && y > 0) {
    x -= 1;
    y -= 1;
    ops.push({ tipo: 'igual', de: x, ate: x + 1 });
  }
  return ops.reverse();
}

/**
 * Compara as palavras de dois textos.
 *
 * @param {string} antes
 * @param {string} depois
 * @param {{ contexto?: number, maxD?: number }} [opcoes]
 *   contexto: palavras de contexto de cada lado de uma diferença (padrão 5);
 *   maxD: distância máxima do diff (padrão 3000); acima disso o resultado vem `truncado`.
 * @returns {{
 *   iguais: boolean, truncado: boolean, similaridade: number,
 *   palavrasAntes: number, palavrasDepois: number,
 *   diferencas: Array<{
 *     tipo: 'removido' | 'adicionado' | 'trocado',
 *     posicaoAntes: number, posicaoDepois: number,
 *     antes: string[], depois: string[],
 *     contexto: { antes: string[], depois: string[] },
 *   }>,
 * }}
 */
export function compararPalavras(antes, depois, { contexto = 5, maxD = 3000 } = {}) {
  const a = palavrasDe(antes);
  const b = palavrasDe(depois);

  // prefixo e sufixo comuns saem antes do diff: é o caso típico de edição pequena em texto grande
  let ini = 0;
  while (ini < a.length && ini < b.length && a[ini] === b[ini]) ini += 1;
  let fimA = a.length;
  let fimB = b.length;
  while (fimA > ini && fimB > ini && a[fimA - 1] === b[fimB - 1]) {
    fimA -= 1;
    fimB -= 1;
  }

  const base = { palavrasAntes: a.length, palavrasDepois: b.length };
  if (ini === fimA && ini === fimB) {
    return { iguais: true, truncado: false, similaridade: 1, diferencas: [], ...base };
  }

  const ops = myers(a.slice(ini, fimA), b.slice(ini, fimB), maxD);
  if (!ops) {
    const total = a.length + b.length;
    return {
      iguais: false,
      truncado: true,
      similaridade: total ? (2 * (ini + (a.length - fimA))) / total : 1,
      diferencas: [
        {
          tipo: 'trocado',
          posicaoAntes: ini,
          posicaoDepois: ini,
          antes: a.slice(ini, ini + 20),
          depois: b.slice(ini, ini + 20),
          contexto: { antes: a.slice(Math.max(0, ini - contexto), ini), depois: [] },
        },
      ],
      ...base,
    };
  }

  // agrupa operações consecutivas que não são "igual" numa diferença só
  const diferencas = [];
  let atual = null;
  let casadas = ini + (a.length - fimA);
  for (const op of ops) {
    if (op.tipo === 'igual') {
      casadas += 1;
      atual = null;
      continue;
    }
    if (!atual) {
      atual = { removidas: [], adicionadas: [], posA: null, posB: null };
      diferencas.push(atual);
    }
    if (op.tipo === 'removido') {
      atual.posA ??= ini + op.de;
      atual.removidas.push(a[ini + op.de]);
    } else {
      atual.posB ??= ini + op.de;
      atual.adicionadas.push(b[ini + op.de]);
    }
  }

  // posições que faltam (diferença só de remoção ou só de adição) vêm da posição vizinha
  let desvio = 0; // quanto B está deslocado em relação a A até aqui
  const final = diferencas.map((dif) => {
    const posicaoAntes = dif.posA ?? (dif.posB ?? 0) - desvio;
    const posicaoDepois = dif.posB ?? posicaoAntes + desvio;
    desvio += dif.adicionadas.length - dif.removidas.length;
    const tipo = dif.removidas.length && dif.adicionadas.length ? 'trocado' : dif.removidas.length ? 'removido' : 'adicionado';
    return {
      tipo,
      posicaoAntes,
      posicaoDepois,
      antes: dif.removidas,
      depois: dif.adicionadas,
      contexto: {
        antes: a.slice(Math.max(0, posicaoAntes - contexto), posicaoAntes),
        depois: a.slice(posicaoAntes + dif.removidas.length, posicaoAntes + dif.removidas.length + contexto),
      },
    };
  });

  const total = a.length + b.length;
  return {
    iguais: false,
    truncado: false,
    similaridade: total ? (2 * casadas) / total : 1,
    diferencas: final,
    ...base,
  };
}
