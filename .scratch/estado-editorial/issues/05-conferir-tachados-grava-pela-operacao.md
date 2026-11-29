# 05: Conferir tachados grava pela operação

**What to build:** a conferência de tachados com gravação, além de marcar `<del>` no Markdown, registra os tachados confirmados da norma pela operação do estado editorial, em vez de imprimir o lembrete "atualize tachados". Ver a spec, história 9.

**Blocked by:** 01 (Estado editorial: um dono para o controle).

**Status:** resolved

- [x] A ferramenta de conferir tachados com gravação chama a operação de registrar tachados.
- [x] O lembrete impresso sai; a saída diz quantos tachados foram registrados.
- [x] Em norma concluída, todo `<del>` novo fica registrado e o `check` passa sem passo manual.
- [x] Teste com detecção de tachado simulada (sem PDF real).

## Comments

Resolvido em 29/11/2026. Miolo do `--gravar` separado em `tacharERegistrar({ arquivo, norma, pdfPalavras, estado })`, testado com palavras do PDF simuladas e estado editorial num repositório temporário. Com `--gravar`, o total de `<del>` do arquivo é sempre registrado em `tachados` (mesmo sem linha nova a tachar, para o controle ficar igual ao arquivo); o código de saída é 1 só se sobrarem linhas a ver à mão. No CPC 29 real: 63 `<del>` registrados, controle inalterado. 3 mutações novas, todas pegas. Só mudaram as ferramentas locais (fora do git).
