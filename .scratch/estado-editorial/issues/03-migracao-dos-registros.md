# 03: Migração dos registros existentes

**What to build:** um comando único nas ferramentas locais reconfere cada norma concluída contra o PDF. Onde a contagem nova de divergências sem explicação bate com a registrada, grava a conferência com a impressão digital do Markdown; onde não bate (ou falta PDF esperado), não carimba e lista a norma. Normas "sem fonte" recebem a impressão direto. Depois da migração, registro sem impressão em norma concluída passa a ser erro no lint. Ver a spec, histórias 21–23.

**Blocked by:** 02 (Conferência com impressão digital do Markdown).

**Status:** ready-for-agent

- [ ] Comando de migração com modo de só mostrar (padrão) e modo de gravar.
- [ ] Carimba só onde a contagem nova bate com a registrada; lista as que não bateram, com a contagem nova e a registrada.
- [ ] "Sem fonte" recebe a impressão sem conferência.
- [ ] Rodado no acervo: todas as 52 concluídas carimbadas (o CPC 03 foi resolvido em 29/11/2026; nenhuma exceção esperada). Se alguma não bater, parar e relatar em vez de carimbar.
- [ ] Lint: impressão ausente em norma concluída vira erro; `npm run check` passa depois da migração.
- [ ] Testes com conferência simulada (o verificador aceita leitura de PDF injetada).
