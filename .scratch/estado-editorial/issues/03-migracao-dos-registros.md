# 03: Migração dos registros existentes

**What to build:** um comando único nas ferramentas locais reconfere cada norma concluída contra o PDF. Onde a contagem nova de divergências sem explicação bate com a registrada, grava a conferência com a impressão digital do Markdown; onde não bate (ou falta PDF esperado), não carimba e lista a norma. Normas "sem fonte" recebem a impressão direto. Depois da migração, registro sem impressão em norma concluída passa a ser erro no lint. Ver a spec, histórias 21–23.

**Blocked by:** 02 (Conferência com impressão digital do Markdown).

**Status:** resolved

- [x] Comando de migração com modo de só mostrar (padrão) e modo de gravar.
- [x] Carimba só onde a contagem nova bate com a registrada; lista as que não bateram, com a contagem nova e a registrada.
- [x] "Sem fonte" recebe a impressão sem conferência.
- [x] Rodado no acervo: todas as 52 concluídas carimbadas (o CPC 03 foi resolvido em 29/11/2026; nenhuma exceção esperada). Se alguma não bater, parar e relatar em vez de carimbar.
- [x] Lint: impressão ausente em norma concluída vira erro; `npm run check` passa depois da migração.
- [x] Testes com conferência simulada (o verificador aceita leitura de PDF injetada).

## Comments

Resolvido em 29/11/2026. Ferramenta local `migrar-impressoes.mjs` (plano numa função pura, testada com conferência simulada). Ensaio e gravação no acervo: as 52 concluídas batem com a contagem registrada e foram carimbadas; nenhuma divergente, nenhuma sem PDF. Carimbar = registrar de novo o mesmo registro pela operação do estado (o registro não muda; entra só `texto_conferido`). `conferencia-sem-impressao` passou a ser defeito (erro em concluída). Testes do lint de outras regras passaram a montar conferência em dia. 5 mutações novas, todas pegas.
