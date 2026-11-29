# 05: Conferir tachados grava pela operação

**What to build:** a conferência de tachados com gravação, além de marcar `<del>` no Markdown, registra os tachados confirmados da norma pela operação do estado editorial, em vez de imprimir o lembrete "atualize tachados". Ver a spec, história 9.

**Blocked by:** 01 (Estado editorial: um dono para o controle).

**Status:** ready-for-agent

- [ ] A ferramenta de conferir tachados com gravação chama a operação de registrar tachados.
- [ ] O lembrete impresso sai; a saída diz quantos tachados foram registrados.
- [ ] Em norma concluída, todo `<del>` novo fica registrado e o `check` passa sem passo manual.
- [ ] Teste com detecção de tachado simulada (sem PDF real).
