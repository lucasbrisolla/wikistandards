// Base do acervo: quantas divergências sem explicação cada norma tinha da última vez.
// Serve para mudar o verificador com segurança: nenhuma norma pode piorar, e comparação truncada nunca
// pode aparecer "sem divergência".

/** Resumo de um lote: { nome: { sem: nº sem explicação, truncada: bool } } (só normas com PDF e sem erro). */
export function resumoDoLote(lote) {
  const r = {};
  for (const i of lote.itens) if (i.resultado) r[i.nome] = { sem: i.resultado.semExplicacao.length, truncada: Boolean(i.resultado.truncado) };
  return r;
}

/** Compara o resumo de agora com a base: o que melhorou, piorou, e truncadas que ficaram limpas. */
export function compararComBase(atual, base) {
  const melhoraram = [];
  const pioraram = [];
  const truncadasLimpas = [];
  for (const [nome, a] of Object.entries(atual)) {
    if (a.truncada && a.sem === 0) truncadasLimpas.push(nome);
    const b = base[nome];
    if (!b) continue;
    if (a.sem < b.sem) melhoraram.push({ nome, de: b.sem, para: a.sem });
    if (a.sem > b.sem) pioraram.push({ nome, de: b.sem, para: a.sem });
  }
  return { melhoraram, pioraram, truncadasLimpas, reprova: pioraram.length > 0 || truncadasLimpas.length > 0 };
}

export function formatarComparacao(c) {
  const linhas = ['Comparação com a base:'];
  for (const m of c.melhoraram) linhas.push(`  melhorou  ${m.nome}: ${m.de} → ${m.para}`);
  for (const p of c.pioraram) linhas.push(`  PIOROU    ${p.nome}: ${p.de} → ${p.para}`);
  for (const t of c.truncadasLimpas) linhas.push(`  SUSPEITO  ${t}: comparação truncada sem divergência`);
  if (!c.melhoraram.length && !c.pioraram.length && !c.truncadasLimpas.length) linhas.push('  nada mudou');
  return linhas.join('\n');
}
