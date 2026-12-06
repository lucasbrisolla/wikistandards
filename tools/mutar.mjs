#!/usr/bin/env node
// Teste de mutação: planta um defeito por vez no código, roda o teste e confere que ele REPROVA.
// Um defeito que sobrevive é um teste que falta. O arquivo é sempre restaurado, mesmo com erro.
//
// Uso:  node mutar.mjs <mutacoes.json>
//
// mutacoes.json:
//   {
//     "comando": ["node", "--test", "explicacoes.test.mjs"],   // roda a partir da pasta do JSON
//     "mutacoes": [
//       { "nome": "tabela sem conferir contagem", "arquivo": "fidelidade.mjs",
//         "de": "if (!mesmaContagem(limpar(pdf), limpar(md))) continue;", "para": "" }
//     ]
//   }
// "pasta" (opcional) é de onde rodar o comando e a base dos caminhos, relativa ao JSON; padrão: a pasta
// do JSON. Caminhos de "arquivo" são relativos a essa pasta. "de" precisa aparecer no arquivo.
// "tempo" (opcional, em segundos; padrão 120) limita cada rodada do teste: mutação que trava o teste (laço
// infinito) conta como pega, e o arquivo é restaurado em seguida.
// Antes de plantar, o teste tem de PASSAR sem mutação; senão o resultado não diria nada.
//
// Saída: 0 = todos os defeitos pegos; 1 = algum sobreviveu; 2 = uso incorreto ou teste já falhando.

import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const caminho = process.argv[2];
if (!caminho) {
  console.error('Uso: node mutar.mjs <mutacoes.json>');
  process.exit(2);
}
const json = JSON.parse(readFileSync(caminho, 'utf8'));
const pasta = resolve(dirname(resolve(caminho)), json.pasta ?? '.');
const { comando, mutacoes } = json;

const tempo = (json.tempo ?? 120) * 1000;
// roda o teste num grupo de processos próprio: no tempo esgotado, mata o grupo inteiro (o `node --test` abre
// subprocessos, que ficariam órfãos em laço se só o pai morresse)
let grupoAtual = null;
const passa = () =>
  new Promise((ok) => {
    const filho = spawn(comando[0], comando.slice(1), { cwd: pasta, stdio: 'ignore', detached: true });
    grupoAtual = filho.pid;
    const relogio = setTimeout(() => {
      try {
        process.kill(-filho.pid, 'SIGKILL');
      } catch {}
    }, tempo);
    filho.on('exit', (codigo) => {
      clearTimeout(relogio);
      ok(codigo === 0); // reprovou ou estourou o tempo: false
    });
  });

// interrupção (Ctrl+C, timeout de quem chamou) entre uma rodada e outra: devolve o arquivo antes de sair
let emCurso = null;
for (const sinal of ['SIGINT', 'SIGTERM', 'SIGHUP'])
  process.on(sinal, () => {
    try {
      if (grupoAtual) process.kill(-grupoAtual, 'SIGKILL');
    } catch {}
    if (emCurso) writeFileSync(emCurso.arquivo, emCurso.original);
    process.exit(130);
  });

// todos os trechos precisam existir antes de começar: uma lista desatualizada não mede nada
const faltando = mutacoes.filter((m) => !readFileSync(resolve(pasta, m.arquivo), 'utf8').includes(m.de));
if (faltando.length) {
  console.error(`Trecho não encontrado (lista desatualizada?):\n${faltando.map((m) => `  ${m.nome} em ${m.arquivo}`).join('\n')}`);
  process.exit(2);
}

if (!(await passa())) {
  console.error(`O teste já falha sem mutação (${comando.join(' ')}): conserte antes de medir.`);
  process.exit(2);
}

let sobreviveram = 0;
for (const m of mutacoes) {
  const arquivo = resolve(pasta, m.arquivo);
  const original = readFileSync(arquivo, 'utf8');
  if (!original.includes(m.de)) {
    console.error(`Trecho não encontrado em ${m.arquivo} (${m.nome}): ${m.de}`);
    process.exit(2);
  }
  let reprovou;
  try {
    emCurso = { arquivo, original };
    writeFileSync(arquivo, original.replace(m.de, m.para));
    reprovou = !(await passa());
  } finally {
    writeFileSync(arquivo, original);
    emCurso = null;
  }
  if (!reprovou) sobreviveram += 1;
  console.log(`${reprovou ? 'pego       ' : 'SOBREVIVEU '} ${m.nome}`);
}
console.log(sobreviveram ? `\n${sobreviveram} de ${mutacoes.length} defeito(s) sobreviveram: falta teste.` : `\nTodos os ${mutacoes.length} defeitos foram pegos.`);
process.exit(sobreviveram ? 1 : 0);
