> **Status:** rascunho, ainda não publicado como issue. Rótulo pretendido ao publicar: `ready-for-agent` (antes, rodar `/setup-matt-pocock-skills` para configurar o rastreador).
> Decisões já confirmadas com o autor (29/11/2026): escopo = candidatos 1 e 3 da revisão de arquitetura (registro de conclusão que sabe quando ficou velho + um dono para o controle editorial); um só ponto de teste, no repositório: o módulo de estado editorial, com a conferência contra o PDF entrando como dado; a leitura do PDF continua nas ferramentas locais.

## Problem Statement

Quem mantém o acervo (o autor e outra pessoa que usa o mesmo repositório) marca uma norma como **concluída** quando ela está revisada, sem erro de lint e **fiel ao PDF**. Hoje "fiel ao PDF" não é verificado no momento em que o lint roda: o lint lê um número gravado no controle editorial (quantas divergências sem explicação a última conferência achou) e confia nele.

Esse número não está ligado ao texto que foi conferido. O registro guarda a impressão digital do **PDF**, não a do Markdown. Quando o texto da norma muda depois da conferência, o número antigo continua valendo para o lint.

Foi o que aconteceu ao incorporar as Revisões de Pronunciamentos Técnicos nº 28 e 29: o texto novo da Revisão não está no PDF compilado, então a conferência passou a achar divergências em 15 normas concluídas, mas o controle continuou dizendo zero e o lint continuou dizendo "0 divergentes". Ninguém foi avisado. O problema só apareceu por acaso, ao testar uma opção nova do verificador.

Além disso, o controle editorial é um arquivo JSON que várias ferramentas leem e gravam cada uma do seu jeito:

- dois leitores com esquemas diferentes (um preenche padrões e junta o registro de Revisões, o outro devolve o arquivo cru);
- quatro escritores, com três critérios de ordenação diferentes, e scripts Python de aplicação de Revisão que gravam o arquivo direto, sem ordenar;
- cada escritor atualiza só a sua parte: aceitar uma divergência não atualiza a contagem; conferir tachados **imprime** um lembrete para alguém atualizar os tachados à mão; concluir uma norma roda outros comandos e lê o resultado raspando o texto que eles imprimem.

Para concluir ou reconferir uma norma, a pessoa precisa saber em que ordem rodar quatro comandos. Esquecer um deixa o controle mentindo, sem aviso.

## Solution

O controle editorial ganha um dono: um módulo de **estado editorial** no repositório, que é o único a ler e gravar o arquivo. As ferramentas deixam de mexer no JSON e passam a pedir operações com nome: marcar revisada, aceitar divergência, registrar conferência, registrar tachados, incorporar Revisão. Cada operação mantém o arquivo no formato canônico (mesma ordem de chaves, mesma ordenação, mesma quebra de linha final), então o diff do controle passa a mostrar só o que mudou de fato.

A **conferência** (o registro de fidelidade ao PDF) passa a guardar, junto com a impressão digital do PDF e as contagens, a **impressão digital do Markdown** que foi conferido. O lint compara essa impressão com o arquivo atual. Se forem diferentes, a conferência está **velha**: é aviso numa norma em revisão e erro numa norma concluída, com a instrução de reconferir. Qualquer mudança no texto de uma norma concluída, inclusive a incorporação de uma Revisão, obriga a reconferir antes do commit.

Do ponto de vista de quem trabalha:

- mexeu no texto de uma norma concluída e esqueceu de reconferir: o `check` falha e diz qual norma e qual comando rodar;
- aceitou divergências: a mesma operação já recalcula a contagem, sem um segundo comando;
- concluiu uma norma: o resultado vem das operações, não da leitura de texto impresso.

## User Stories

1. Como mantenedor do acervo, quero que o lint acuse quando o texto de uma norma concluída mudou depois da última conferência com o PDF, para que uma conferência velha nunca passe por válida.
2. Como mantenedor, quero que a mensagem do lint diga qual norma está com a conferência velha e qual comando reconfere, para corrigir sem procurar na documentação.
3. Como mantenedor, quero que conferência velha seja erro em norma concluída e aviso em norma ainda em revisão, para não travar o trabalho em norma crua.
4. Como mantenedor, quero que a conferência registre a impressão digital do Markdown conferido, para que o registro diga exatamente sobre qual texto ele vale.
5. Como mantenedor, quero que a conferência continue registrando a impressão digital do PDF, para que o aviso de PDF trocado continue funcionando.
6. Como mantenedor, quero que normas registradas como "sem fonte" (sem PDF) continuem aceitas como concluídas, para não punir as ICPCs que não têm PDF.
7. Como mantenedor, quero que uma norma "sem fonte" também registre a impressão digital do Markdown, para saber se o texto mudou desde a revisão, mesmo sem PDF para comparar.
8. Como mantenedor, quero que aceitar uma divergência recalcule a contagem de divergências sem explicação na mesma operação, para que eu não precise lembrar de reconferir em seguida.
9. Como mantenedor, quero que a conferência de tachados atualize a lista de tachados confirmados pela própria operação, em vez de imprimir um lembrete para eu fazer à mão.
10. Como mantenedor, quero que concluir uma norma use as operações do estado editorial e leia os resultados delas, não o texto impresso por outros comandos, para que uma mudança de mensagem não quebre a conclusão.
11. Como mantenedor, quero que o controle editorial seja sempre gravado no mesmo formato (ordem de chaves, ordenação das normas, indentação, quebra de linha final), para que o diff mostre só mudanças reais.
12. Como mantenedor, quero que as normas sejam ordenadas da mesma forma em todas as seções do controle (ordem numérica: CPC 2 antes de CPC 10), para que o arquivo seja previsível.
13. Como mantenedor, quero que a leitura do controle preencha os padrões das seções ausentes num lugar só, para que nenhuma ferramenta precise tratar seção faltando.
14. Como mantenedor, quero que o estado editorial valide o que recebe (forma do registro de conferência, data, contagens não negativas, norma existente) e recuse dado inválido com uma mensagem clara, para que um erro de script não corrompa o controle.
15. Como mantenedor, quero que a gravação do controle seja atômica, para que uma interrupção no meio não deixe o arquivo pela metade.
16. Como autor de scripts de aplicação de Revisão (em Python), quero registrar tachados novos, marcar a Revisão como incorporada e pedir a reconferência por um comando de linha do estado editorial, para não escrever JSON à mão.
17. Como autor de scripts de aplicação de Revisão, quero que marcar uma norma como `incorporada` para uma Revisão exija que a conferência dela esteja em dia, para que o registro de Revisões não declare incorporada uma norma cuja fidelidade não foi reconferida.
18. Como a outra pessoa que usa o repositório, sem as ferramentas locais de PDF, quero que o lint e o `check` funcionem sem PDF e sem as ferramentas, para continuar trabalhando como hoje.
19. Como a outra pessoa que usa o repositório, quero entender pelo erro do lint que a conferência precisa ser refeita por quem tem os PDFs, para não ficar travado sem saber por quê.
20. Como mantenedor, quero um resumo (`npm run resumo`) que conte quantas normas concluídas estão com a conferência velha, para ver o tamanho do problema de uma vez.
21. Como mantenedor, quero uma migração única que acrescente a impressão digital do Markdown aos registros existentes, para que as normas já conferidas não virem todas "velhas" de uma vez.
22. Como mantenedor, quero que essa migração só carimbe a impressão digital de normas cuja contagem registrada bata com uma conferência nova, para não legitimar um registro já velho.
23. Como mantenedor, quero que a migração liste as normas que não pôde carimbar (conferência divergente ou PDF ausente), para resolver uma a uma.
24. Como mantenedor, quero que mudanças que não alteram o texto comparado (por exemplo, só espaço em branco no fim do arquivo) não deixem a conferência velha, se a impressão digital for tirada do texto normalizado; ou, se for do arquivo inteiro, quero saber disso explicitamente, para não ser surpreendido.
25. Como mantenedor, quero que o lint continue rápido (sem ler PDF, sem rodar o verificador), para que o `check` do pre-commit não fique lento.
26. Como mantenedor, quero que as ferramentas locais que hoje leem e gravam o controle passem a usar o módulo do repositório, para que uma regra nova valha em todo lugar.
27. Como mantenedor, quero que o identificador "sem fonte" seja definido num lugar só, para que repositório e ferramentas não divirjam.
28. Como mantenedor, quero que o registro de Revisões do CPC continue lido junto com o controle editorial, como hoje, para não mudar o comportamento do aviso `revisao-pendente`.
29. Como agente de IA trabalhando no acervo, quero que a documentação (skill de revisão e CONTRIBUTING) descreva o ciclo "mudou o texto, reconfira", para seguir o fluxo sem depender de memória de sessão.
30. Como mantenedor, quero que o teste de mutação cubra as regras novas (conferência velha, ordenação canônica, recusa de dado inválido), para saber que os testes pegam regressão.

## Implementation Decisions

- **Módulo novo: estado editorial**, no repositório, ao lado da biblioteca do lint. É o único módulo que lê e grava o controle editorial. Interface em operações nomeadas sobre uma norma (caminho no site):
  - `ler()`: estado com padrões preenchidos (as seções revisados, tachados, exceções do sumário, proveniência, divergências aceitas) e o registro de Revisões do CPC anexado, como a leitura do lint faz hoje.
  - `marcarRevisada(norma)`.
  - `aceitarDivergencias(norma, divergencias, motivo)`.
  - `registrarConferencia(norma, conferencia)`: a conferência chega pronta das ferramentas, com a impressão digital do PDF (ou "sem fonte"), a revisão do PDF, a data, as contagens (sem explicação, tachados a conferir) e a impressão digital do Markdown que foi conferido.
  - `registrarTachados(norma, linhas)`.
  - `incorporarRevisao(numero, norma)`: recusa se a conferência da norma estiver velha.
  - Toda operação valida, aplica, ordena no formato canônico e grava de forma atômica (arquivo temporário + renomear).
- **O dado entra, o PDF fica de fora.** O módulo não lê PDF nem roda o verificador. Quem mede (o verificador nas ferramentas locais) entrega a conferência como dado. É isso que mantém um só seam e deixa o repositório sem dependência de PDF.
- **Impressão digital do Markdown:** sha256 do conteúdo do arquivo da norma. Decisão a fixar na implementação: arquivo inteiro (simples, detecta qualquer mudança) ou texto normalizado pela regra de palavras do repositório (ignora mudança só de formatação). Recomendação: arquivo inteiro. Mudança de formatação numa norma concluída também merece reconferência (já houve formatação que mudou o alinhamento do verificador e desfez divergências aceitas).
- **Conferência velha no lint:** regra nova. Compara a impressão registrada com a do arquivo atual. Entra na lista de defeitos (erro em norma concluída, aviso nas demais). Norma concluída sem impressão do Markdown registrada também conta como velha, depois da migração. A regra de fidelidade atual (contagem sem explicação = 0) continua.
- **Formato canônico do controle:** chaves de topo numa ordem fixa; normas ordenadas por comparação numérica em português (CPC 2 antes de CPC 10); listas internas na ordem de inserção, salvo onde já há ordem natural (tachados por linha); indentação de 2 espaços; quebra de linha no fim.
- **Comando de linha do estado editorial**, para os scripts Python e para uso à mão: subcomandos espelhando as operações (marcar-revisada, registrar-tachados, incorporar-revisao, conferencia-velha para consultar). As ferramentas Node importam o módulo direto.
- **Ferramentas locais migradas:** concluir, aceitar, verificar fidelidade com registro e conferir tachados com gravação passam a chamar as operações. Concluir deixa de raspar o texto impresso e usa os valores de retorno. A leitura crua do controle nas ferramentas sai.
- **Aceitar divergência recalcula:** a ferramenta de aceitar já mede as divergências para casar o texto; ela passa a entregar a conferência recalculada junto, numa operação só.
- **"Sem fonte"** passa a ser definido só no módulo do repositório; as ferramentas importam.
- **Migração única:** comando nas ferramentas locais que reconfere cada norma concluída; onde a contagem nova bate com a registrada, grava a conferência com a impressão do Markdown; onde não bate, lista a norma e não carimba. Normas "sem fonte" ganham a impressão direto.
- **Registro de Revisões do CPC:** continua num arquivo separado e lido junto. A operação de incorporar Revisão grava nele com o mesmo formato canônico.

## Testing Decisions

- **Um bom teste aqui atravessa só a interface do estado editorial** (as operações e a leitura) e o lint. Prepara um repositório mínimo numa pasta temporária (controle + uma ou duas normas), chama operações, relê, e roda o lint sobre o resultado. Não testa funções internas de ordenação ou validação isoladamente: elas são exercitadas pelas operações.
- **Módulos testados:**
  - Estado editorial: cada operação; formato canônico (gravar, ler e gravar de novo dá o mesmo arquivo; a ordem de entrada não muda a saída); recusa de dado inválido sem tocar no arquivo; escrita atômica (falha simulada não deixa arquivo truncado).
  - Lint: conferência velha é erro em concluída e aviso em norma em revisão; conferência em dia não acusa nada; "sem fonte" com impressão em dia passa; concluída sem impressão registrada é velha.
  - Incorporar Revisão: recusa com conferência velha, aceita com conferência em dia.
  - Ciclo de ponta a ponta no repositório temporário: registrar conferência, editar o Markdown, o lint acusa; registrar de novo, o lint limpa.
  - Comando de linha: um teste por subcomando, com o mesmo repositório temporário.
- **Prior art:**
  - Os testes do guarda de palavras criam repositórios git temporários e rodam a linha de comando de verdade, limpando as variáveis `GIT_*` herdadas do hook.
  - Os testes do lint montam o estado com um ajudante que preenche as seções e chamam o lint sobre um texto mínimo de norma.
  - Os testes de proveniência nas ferramentas cobrem os ajudantes puros que este módulo absorve.
- **Teste de mutação:** acrescentar mutações para a regra de conferência velha, a ordenação canônica, a validação e a recusa em incorporar Revisão; o teste de mutações desarmadas já protege contra mutação esquecida.
- **Fora do repositório:** a migração e as ferramentas migradas são testadas nas ferramentas locais, com conferência simulada (o verificador já aceita leitura de PDF injetada).

## Out of Scope

- Detectar e consertar defeitos de estrutura no mesmo módulo (candidato 2 da revisão de arquitetura): spec separada.
- Unificar a definição de palavra (candidato 4), o adapter do poppler (candidato 5) e a resolução de PDF/família/caminho (candidato 6).
- Rodar o verificador de fidelidade dentro do lint ou do `check`: o lint continua sem PDF.
- Reescrever os scripts de lote já executados das Revisões 26, 28 e 29: ficam como histórico. Só os próximos usam o comando de linha.
- A decisão pendente do CPC 03 ("compomentes" no sumário): é editorial, não muda com esta spec. Com ela, porém, a norma passará a aparecer como conferência velha até ser resolvida.
- Interface visual do site.

## Further Notes

- O incidente que motivou a spec, com números: depois das Revisões 28 e 29, 15 CPCs concluídos tinham de 1 a 5 divergências sem explicação cada (44 no total), todas texto da Revisão menos 2. O controle dizia zero em todos. Foi corrigido à mão em 29/11/2026, aceitando as divergências e registrando de novo. Esta spec torna esse estado impossível de passar pelo `check`.
- O repositório é compartilhado e deve continuar leve: nenhuma dependência nova; o módulo usa só a biblioteca padrão do Node.
- A revisão de arquitetura que originou a spec (`revisao-de-arquitetura-2026-11-29.html`, nesta pasta) traz os diagramas de antes e depois dos candidatos 1 e 3.
