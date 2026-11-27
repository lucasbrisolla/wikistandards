#!/usr/bin/env node
// Verifica o contraste (WCAG 2.x) dos pares texto/fundo do site nos temas claro e escuro.
//
// Fonte das cores: os tokens de assets/site.css (bloco :root = claro, bloco
// body[data-theme-mode="dark"] = escuro; o escuro herda do claro o que não redefine).
// Fonte dos pares: a lista PARES abaixo — ao criar um componente com texto ou controle
// novo, acrescente aqui o par (cor do primeiro plano, cor do fundo onde ele aparece).
//
// Mínimos usados:
//   texto  4.5:1  (WCAG 1.4.3, nível AA)
//   ui     3.0:1  (WCAG 1.4.11: anel de foco, borda de campo, ícones e glifos)
//
// Uso:
//   node scripts/verificar-contraste.mjs          só falhas e o resumo
//   node scripts/verificar-contraste.mjs --todos  todos os pares
//   node scripts/verificar-contraste.mjs --css x  confere outro arquivo CSS (para testar o verificador)
//
// Sai com código 1 se algum par falhar, se um token citado não existir ou se houver
// cor hexadecimal literal fora dos blocos de tokens em site.css.

import { readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const indiceCss = process.argv.indexOf('--css');
const CSS_PATH = indiceCss >= 0
  ? process.argv[indiceCss + 1]
  : fileURLToPath(new URL('../assets/site.css', import.meta.url));
const MINIMO = { texto: 4.5, ui: 3 };

// [primeiro plano, fundo, tipo, onde aparece]
const PARES = [
  // conteúdo markdown
  ['md-text', 'surface-content', 'texto', 'Parágrafos e listas'],
  ['md-heading', 'surface-content', 'texto', 'Títulos e negrito'],
  ['md-em', 'surface-content', 'texto', 'Itálico'],
  ['md-quote', 'surface-content', 'texto', 'Citações'],
  ['link', 'surface-content', 'texto', 'Links no texto'],
  ['link-hover', 'surface-content', 'texto', 'Links no texto (hover)'],
  ['link', 'table-bg', 'texto', 'Links em linha de tabela'],
  ['link', 'table-bg-alt', 'texto', 'Links em linha de tabela alternada'],
  ['link-hover', 'table-bg', 'texto', 'Links em tabela (hover)'],
  ['link-hover', 'table-bg-alt', 'texto', 'Links em tabela alternada (hover)'],
  ['table-ink', 'table-bg', 'texto', 'Células de tabela'],
  ['table-ink', 'table-bg-alt', 'texto', 'Células de tabela alternada'],
  ['table-head-ink', 'table-head-bg', 'texto', 'Cabeçalho de tabela'],
  ['code-ink', 'code-bg', 'texto', 'Código em linha'],
  ['pre-ink', 'code-bg', 'texto', 'Bloco de código'],
  ['ink', 'surface-content', 'texto', 'Título da norma'],
  ['ink-muted', 'surface-content', 'texto', 'Subtítulo da norma e texto da home'],
  ['accent-ink', 'surface-content', 'texto', 'Rótulo (kicker) da norma'],
  ['ink-faint', 'surface-content', 'texto', 'Marcador de trecho revogado'],

  // sidebar
  ['nav-link', 'surface-sidebar', 'texto', 'Links da sidebar'],
  ['theme-color', 'surface-sidebar', 'texto', 'Item ativo da sidebar'],
  ['ink', 'surface-sidebar', 'texto', 'Rótulos de seção da sidebar'],
  ['ink-muted', 'surface-sidebar', 'texto', 'Subitens da sidebar'],
  ['accent-ink', 'surface-sidebar', 'ui', 'Seta do item ativo'],
  ['ink', 'surface-group', 'texto', 'Botão "Normas CPC"'],
  ['ink-muted', 'surface-group', 'texto', 'Lista de normas CPC'],
  ['ink-faint', 'surface-group', 'ui', 'Seta do botão "Normas CPC"'],
  ['ink', 'surface-hover', 'texto', 'Item hover/ativo da sidebar e da lista CPC'],

  // sumário da página
  ['ink-muted', 'surface-toc', 'texto', 'Links do sumário'],
  ['ink', 'surface-toc', 'texto', 'Link ativo/hover do sumário'],
  ['ink-faint', 'surface-toc', 'ui', 'Setas do sumário'],

  // cartões da home
  ['ink', 'card-from', 'texto', 'Título do cartão'],
  ['ink', 'card-to', 'texto', 'Título do cartão (fim do gradiente)'],
  ['ink-muted', 'card-from', 'texto', 'Descrição do cartão'],
  ['ink-muted', 'card-to', 'texto', 'Descrição do cartão (fim do gradiente)'],
  ['ink', 'card-hover-from', 'texto', 'Título do cartão (hover)'],
  ['ink', 'card-hover-to', 'texto', 'Título do cartão (hover, fim do gradiente)'],
  ['ink-muted', 'card-hover-from', 'texto', 'Descrição do cartão (hover)'],
  ['ink-muted', 'card-hover-to', 'texto', 'Descrição do cartão (hover, fim do gradiente)'],

  // controles flutuantes e busca (superfície elevada)
  ['ink', 'surface-raised', 'texto', 'Botões flutuantes, busca e título do modal'],
  ['ink-muted', 'surface-raised', 'texto', 'Ajuda da busca e opções do menu de aparência'],
  ['ink-faint', 'surface-raised', 'ui', 'Ícone da busca'],
  ['ink', 'surface-hover', 'texto', 'Controles em hover e tecla <kbd>'],
  ['ink-muted', 'surface-hover', 'texto', 'Contador do botão de revogados (hover)'],
  ['ink-muted', 'surface-subtle', 'texto', 'Botão fechar da busca'],
  ['ink-faint', 'surface-subtle', 'texto', 'Tecla de atalho "/"'],
  ['ink', 'surface-subtle', 'texto', 'Sugestões da busca'],

  // busca: campo e resultados
  ['ink', 'surface-field', 'texto', 'Texto digitado e código do resultado'],
  ['ink-muted', 'surface-field', 'texto', 'Título, selo e mensagens da busca'],
  ['ink-faint', 'surface-field', 'texto', 'Placeholder e linha de contexto'],
  ['ink', 'surface-field-hover', 'texto', 'Resultado ativo: código'],
  ['ink-muted', 'surface-field-hover', 'texto', 'Resultado ativo: título e selo'],
  ['ink-faint', 'surface-field-hover', 'texto', 'Resultado ativo: contexto'],
  ['mark-ink', 'mark-bg', 'texto', 'Trecho destacado no resultado'],

  // elementos não textuais
  ['line-input', 'surface-field', 'ui', 'Borda do campo de busca'],
  ['line-input', 'surface-raised', 'ui', 'Contorno do interruptor de revogados (desligado, no artigo)'],
  ['line-input', 'surface-toc', 'ui', 'Contorno do interruptor de revogados (desligado, no sumário) e barra de rolagem do sumário'],
  ['line-input', 'surface-group', 'ui', 'Barra de rolagem da lista de normas CPC'],
  ['theme-color', 'surface-toc', 'ui', 'Interruptor de revogados ligado, no sumário'],
  ['theme-color', 'surface-raised', 'ui', 'Interruptor de revogados ligado, no artigo'],
  ['surface-raised', 'theme-color', 'ui', 'Marcador sobre o interruptor ligado'],
  ['ink-muted', 'surface-subtle', 'ui', 'Marcador sobre o interruptor desligado'],
  ['line-input', 'surface-content', 'ui', 'Borda das caixas de seleção'],
  ['theme-color', 'surface-content', 'ui', 'Barra de progresso de leitura'],
  ['focus', 'surface-content', 'ui', 'Anel de foco no conteúdo'],
  ['focus', 'surface-sidebar', 'ui', 'Anel de foco na sidebar'],
  ['focus', 'surface-toc', 'ui', 'Anel de foco no sumário'],
  ['focus', 'surface-raised', 'ui', 'Anel de foco em botões e modal'],
  ['focus', 'surface-group', 'ui', 'Anel de foco na lista CPC'],
  ['focus', 'surface-field', 'ui', 'Anel de foco no campo de busca'],
  ['focus', 'surface-field-hover', 'ui', 'Anel de foco no resultado ativo'],
  ['focus', 'surface-subtle', 'ui', 'Anel de foco em botão fechar e sugestões'],
  ['focus', 'surface-hover', 'ui', 'Anel de foco em item em hover'],
  ['focus', 'card-from', 'ui', 'Anel de foco no cartão da home'],
  ['focus', 'card-to', 'ui', 'Anel de foco no cartão da home (fim do gradiente)'],
];

// ---------- cálculo ----------

function parseHex(valor) {
  const hex = valor.replace('#', '');
  const cheio = hex.length === 3 ? [...hex].map((c) => c + c).join('') : hex;
  if (!/^[0-9a-fA-F]{6}$/.test(cheio)) {
    return null;
  }
  return [0, 2, 4].map((i) => parseInt(cheio.slice(i, i + 2), 16));
}

function luminancia([r, g, b]) {
  const [R, G, B] = [r, g, b].map((canal) => {
    const c = canal / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * R + 0.7152 * G + 0.0722 * B;
}

function razao(a, b) {
  const [claro, escuro] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return (claro + 0.05) / (escuro + 0.05);
}

// ---------- leitura do CSS ----------

function extrairBloco(css, seletor) {
  const inicio = css.indexOf(`${seletor} {`);
  if (inicio < 0) {
    throw new Error(`Bloco "${seletor}" não encontrado em assets/site.css`);
  }
  const fim = css.indexOf('\n}', inicio);
  return { inicio, fim: fim + 2, texto: css.slice(inicio, fim) };
}

function lerTokens(textoBloco) {
  const tokens = {};
  for (const m of textoBloco.matchAll(/--([\w-]+):\s*([^;]+);/g)) {
    tokens[m[1]] = m[2].trim();
  }
  return tokens;
}

function main() {
  const css = readFileSync(CSS_PATH, 'utf8');
  const claro = extrairBloco(css, ':root');
  const escuro = extrairBloco(css, 'body[data-theme-mode="dark"]');

  const tokensClaro = lerTokens(claro.texto);
  const temas = {
    claro: tokensClaro,
    escuro: { ...tokensClaro, ...lerTokens(escuro.texto) },
  };

  const mostrarTodos = process.argv.includes('--todos');
  const erros = [];
  let falhas = 0;
  let total = 0;

  for (const [nomeTema, tokens] of Object.entries(temas)) {
    const linhas = [];

    for (const [fg, bg, tipo, onde] of PARES) {
      const corFg = tokens[fg];
      const corBg = tokens[bg];
      if (!corFg || !corBg) {
        erros.push(`Token ausente no tema ${nomeTema}: ${!corFg ? fg : bg} (par "${onde}")`);
        continue;
      }
      const rgbFg = parseHex(corFg);
      const rgbBg = parseHex(corBg);
      if (!rgbFg || !rgbBg) {
        erros.push(`Token com valor não hexadecimal em par de contraste: ${fg}=${corFg}, ${bg}=${corBg}`);
        continue;
      }

      total += 1;
      const valor = razao(rgbFg, rgbBg);
      const passou = valor >= MINIMO[tipo];
      if (!passou) {
        falhas += 1;
      }
      if (!passou || mostrarTodos) {
        linhas.push(
          `  ${passou ? 'ok   ' : 'FALHA'} ${valor.toFixed(2).padStart(5)}:1  (mín. ${MINIMO[tipo]})  ` +
          `${fg} ${corFg} sobre ${bg} ${corBg}  — ${onde}`,
        );
      }
    }

    if (linhas.length) {
      console.log(`\nTema ${nomeTema}`);
      linhas.forEach((linha) => console.log(linha));
    }
  }

  // cores hexadecimais literais fora dos blocos de tokens furam a verificação
  const semBlocos = [claro, escuro]
    .sort((a, b) => b.inicio - a.inicio)
    .reduce((texto, bloco) => texto.slice(0, bloco.inicio) + texto.slice(bloco.inicio, bloco.fim).replace(/[^\n]/g, ' ') + texto.slice(bloco.fim), css)
    .replace(/\/\*[\s\S]*?\*\//g, (comentario) => comentario.replace(/[^\n]/g, ' '));
  semBlocos.split('\n').forEach((linha, indice) => {
    const m = linha.match(/#[0-9a-fA-F]{3,8}\b/);
    if (m) {
      erros.push(`${basename(CSS_PATH)}:${indice + 1}: cor literal ${m[0]} fora dos tokens — use var(--...)`);
    }
  });

  if (erros.length) {
    console.log('\nProblemas de configuração:');
    erros.forEach((erro) => console.log(`  ! ${erro}`));
  }

  console.log(`\n${total - falhas}/${total} verificações com contraste suficiente (${PARES.length} pares × ${Object.keys(temas).length} temas).`);
  if (falhas || erros.length) {
    process.exitCode = 1;
  }
}

main();
