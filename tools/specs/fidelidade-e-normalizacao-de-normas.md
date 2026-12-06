> **Status:** rascunho local, não publicado. Rótulo pretendido ao publicar: `ready-for-agent`.
> Decisões já confirmadas com o autor: dois pontos de teste (núcleo puro + adaptador fino do poppler); normalizador dentro do repositório, verificador e adaptador em `wikistandards-tools`; publicação adiada.

## Problem Statement

Quem mantém o acervo (hoje o autor, e outra pessoa que também usa o repositório) precisa transformar 215 normas contábeis, convertidas de PDF para Markdown, em texto limpo e **fiel** ao original. Hoje isso é feito por um LLM que lê o PDF e melhora a formatação arquivo por arquivo, e a conclusão é uma afirmação do próprio LLM ("conferido contra o PDF").

O CPC 02 mostra o que dá errado, medido contra o PDF original:

- O texto é fiel (97,6% da sequência de palavras bate), mas **nada verifica isso**; as divergências foram achadas só por uma comparação manual feita agora.
- Ele consta como revisado e ainda tem **26 marcadores de imagem**. Vinte e cinco são o logo do cabeçalho repetido em cada página; **um é uma figura normativa real** (o fluxograma de conversibilidade, página 22) que se perdeu, camuflada entre os de ruído.
- Tem 94 linhas com espaço duplo e palavras partidas pelo conversor ("control ada", "at é"). No acervo, 185 das 215 normas têm espaço duplo no texto (34 mil linhas) e 56 têm marcadores de imagem (1.358 no total), inclusive normas já marcadas como revisadas.
- Há divergências de palavra que um humano precisa decidir ("contabilizados" virou "contabilizadas"; alíneas (c)/(d) do PDF viraram (a)/(b)), e hoje nada as aponta.
- O lint trata marcador de imagem como aviso, então "concluído" não exige que a perda seja resolvida.
- Não se registra qual PDF, em que versão e quando foi usado como fonte.

Problemas mecânicos (espaços, logos, cabeçalhos de página) são resolvidos de forma probabilística e cara, repetidamente, quando poderiam ser resolvidos por regra, de uma vez.

## Solution

Um processo em três etapas, no qual o LLM (ou o humano) trabalha só no que sobra e nunca certifica o próprio trabalho:

1. **Normalizador determinístico** limpa o ruído mecânico de qualquer norma (marcadores do logo, cabeçalhos de página, espaços duplicados) sem jamais alterar uma palavra.
2. **Verificador de fidelidade** compara, página a página, o texto do PDF com o Markdown e entrega um relatório de divergências, separando o que é explicado (trecho removido de propósito, cabeçalho de página) do que exige decisão humana (palavra trocada, alínea renumerada, palavra partida). Para as palavras partidas que o próprio PDF prova, oferece reparo seguro.
3. **LLM ou humano só no resíduo** (hierarquia de headings, tabelas, figuras, tachados). Toda saída dele passa de novo pelo verificador, então ele não consegue mudar palavras em silêncio.

"Norma concluída" passa a significar: lint sem erros, zero divergências sem explicação contra o PDF registrado e nenhum marcador de imagem pendente. Cada norma revisada guarda de onde veio o PDF (arquivo, hash, data, revisão), para que uma mudança de fonte seja percebida.

## User Stories

1. Como mantenedor, quero rodar um normalizador em qualquer norma, para que o ruído mecânico da conversão saia sem eu pedir a um LLM.
2. Como mantenedor, quero que o normalizador nunca altere nenhuma palavra do texto normativo, para que a fidelidade jurídica e técnica seja garantida por construção.
3. Como mantenedor, quero que rodar o normalizador duas vezes dê o mesmo resultado da primeira, para que eu possa reaplicá-lo com segurança.
4. Como mantenedor, quero ver o diff do que o normalizador mudaria antes de ele gravar qualquer coisa, para que nenhum arquivo seja alterado sem eu enxergar.
5. Como mantenedor, quero que os marcadores de imagem que são o logo repetido em cada página sejam removidos automaticamente, para que o texto deixe de ter ruído visual.
6. Como mantenedor, quero que um marcador de imagem que corresponde a uma figura real nunca seja removido, para que figuras normativas não se percam.
7. Como mantenedor, quero que figuras reais sejam apontadas com a página de origem, para que eu saiba exatamente o que precisa ser extraído.
8. Como mantenedor, quero extrair uma figura real para a pasta de assets e referenciá-la no Markdown com texto alternativo, para que o fluxograma do CPC 02 volte à norma (como já foi feito no CPC 06).
9. Como mantenedor, quero que cabeçalhos e números de página repetidos no PDF não contem como divergência, para que o relatório mostre só o que importa.
10. Como mantenedor, quero que espaços duplicados dentro de parágrafos sejam colapsados, sem mexer em tabelas, blocos de código nem na indentação de listas.
11. Como mantenedor, quero que o verificador compare o PDF e o Markdown página a página, para que eu saiba em qual página está cada divergência.
12. Como mantenedor, quero que o relatório classifique cada divergência (só no PDF, só no Markdown, palavra trocada), para que eu triague rápido.
13. Como mantenedor, quero que o relatório separe divergências explicadas de divergências sem explicação, para que eu me concentre nas últimas.
14. Como mantenedor, quero que a remoção dos blocos "Termos de uso" e "Notice" conste como explicada, para que não apareça como perda.
15. Como mantenedor, quero que a comparação ignore sintaxe de Markdown, tags `<del>`, comentários e diferenças de maiúsculas/acentuação de formatação, para que só palavras contem.
16. Como mantenedor, quero que palavras partidas ("control ada") sejam detectadas, para que defeitos do conversor deixem de passar despercebidos.
17. Como mantenedor, quero que uma palavra partida seja reparada automaticamente quando o próprio PDF prova a forma correta, para que o reparo seja seguro e sem adivinhação.
18. Como mantenedor, quero que as palavras partidas que o PDF não prova fiquem só sinalizadas para revisão humana, para que nada seja "corrigido" por palpite.
19. Como mantenedor, quero que alíneas cuja letra diverge do PDF sejam sinalizadas, para que renumerações indevidas (ou legítimas) sejam decididas por uma pessoa.
20. Como mantenedor, quero que trocas de palavra, como "contabilizados" por "contabilizadas", apareçam com contexto, para que eu decida se é erro do conversor, do LLM ou do próprio texto.
21. Como mantenedor, quero um guarda "nenhuma palavra mudou" que compare a norma antes e depois de uma sessão de edição, para que uma sessão de LLM não possa alterar o texto normativo sem eu saber.
22. Como mantenedor, quero que "concluída" exija zero divergências sem explicação contra o PDF registrado, para que a conclusão deixe de ser uma afirmação do LLM.
23. Como mantenedor, quero que marcador de imagem pendente seja um erro de lint, para que uma norma com figura perdida não conste como concluída.
24. Como mantenedor, quero que a mudança de severidade do marcador só entre em vigor depois que o normalizador limpou os logos, para que o `check` não quebre de uma vez em normas já revisadas.
25. Como mantenedor, quero registrar para cada norma revisada o arquivo, o hash, a data e a revisão do PDF usado, para que eu saiba contra o quê ela foi conferida.
26. Como mantenedor, quero que o verificador avise quando o PDF atual tem hash diferente do registrado, para que mudanças de fonte (nova revisão da norma) sejam percebidas.
27. Como mantenedor, quero que normas sem PDF local apareçam como "sem fonte", e não como falha, para que as 23 normas sem PDF não bloqueiem o resto.
28. Como mantenedor, quero que o verificador diga claramente quando o poppler não está instalado, para que o erro seja entendível.
29. Como mantenedor, quero rodar o verificador em uma norma, em uma família ou em todo o acervo, para que eu trabalhe em lote ou em um arquivo só.
30. Como mantenedor, quero um resumo por família (normas verificadas, com divergência, sem fonte), para que eu acompanhe o progresso do acervo.
31. Como outra pessoa que usa o repositório, quero não precisar instalar nada além do que o projeto já pede, para que contribuir continue simples.
32. Como outra pessoa que usa o repositório, quero poder rodar o normalizador só com Node, para que eu aproveite a limpeza mecânica sem ferramentas extras.
33. Como agente de IA em uma sessão editorial, quero que o normalizador e o verificador me digam o que falta em uma norma, para que eu trabalhe só no resíduo e não reaplique regras de memória.
34. Como agente de IA, quero que o verificador reprove minha edição se ela mudou palavras, para que eu corrija antes de entregar.
35. Como revisor humano, quero ver apenas as divergências que exigem decisão, com a página e o contexto, para que a revisão leve minutos e não horas.
36. Como mantenedor, quero que o resultado do normalizador seja testado contra todo o acervo (nenhuma palavra muda em nenhuma das 215 normas), para que uma regressão seja pega antes de afetar o texto normativo.

## Implementation Decisions

**Módulos**

- **Normalizador (núcleo puro).** Função de texto para texto. Recebe o Markdown de uma norma e devolve o Markdown normalizado mais um relatório do que fez. Transformações permitidas, todas sem alterar palavras: remover marcadores de imagem classificados como logo, remover cabeçalhos e numeração de página repetidos, colapsar espaços duplicados fora de tabelas e blocos de código, preservar a indentação de listas. Idempotente. Roda em Node puro, sem dependências, dentro do repositório.
- **Verificador de fidelidade (núcleo puro).** Função que recebe o texto do PDF dividido por página, o Markdown e as opções (remoções permitidas) e devolve um relatório de divergências por página. Fica na pasta de ferramentas locais.
- **Adaptador de PDF (fino).** Chama o poppler (extração de texto por página, listagem e extração de imagens) e entrega texto e metadados de imagem ao núcleo; não tem lógica de negócio. Se o poppler faltar, falha com mensagem clara. Associa norma a PDF por convenção de nome. Um diretório de PDFs configurável, fora do repositório. Norma sem PDF vira "sem fonte". Fica na pasta de ferramentas locais.
- **Lint editorial (existente).** O marcador de imagem sobrando passa de aviso a **erro**, mas só depois de o normalizador limpar os logos; hoje o CPC 02 e o CPC 51, já revisados, têm marcadores e quebrariam o `check`. Ordem de entrega: normalizador, tratamento dos marcadores restantes, depois a mudança de severidade.
- **Estado editorial (existente).** Cada norma revisada ganha campos de proveniência: nome do arquivo-fonte, hash do conteúdo, data da conferência e rótulo de revisão da norma. A contagem de tachados continua manual nesta entrega.

**Regras da comparação** (decididas a partir do protótipo: comparação de sequência de palavras entre `pdftotext` e o Markdown, com 97,6% de similaridade no CPC 02)

- Normalização de ambos os lados: forma Unicode compatível, sem sintaxe de Markdown, sem tags `<del>` nem comentários HTML; palavras são sequências alfanuméricas, mantendo separadores decimais e símbolos como `%` e `º`.
- O texto tachado entra na comparação como texto normal, porque o PDF o extrai também.
- Cabeçalhos e numeração de página são detectados como linhas que se repetem em cada página e excluídos.
- Os blocos "Termos de uso" e "Notice" removidos de propósito constam como remoção explicada.
- Palavra partida só é reparada automaticamente quando a forma junta existe no texto do PDF e a forma separada não; caso contrário é apenas sinalizada.
- Divergências são classificadas em: só no PDF, só no Markdown, palavra trocada, alínea com letra diferente. Cada uma leva página, contexto e se é explicada ou não.

**Classificação de marcadores de imagem.** O marcador no Markdown não diz o que era. No CPC 02 há 26 marcadores, 26 imagens de logo (222×139 px, uma por página) e 1 figura real, então a contagem não casa por ordem. Decisão: classificar cada marcador pela **página em que ele cai** (obtida do alinhamento de palavras do verificador) e pelo conjunto de imagens da página no PDF; logo repetido em todas as páginas é logo, imagem única é figura. Esta é a parte mais incerta e precisa ser validada no CPC 02 antes de se generalizar.

**Guarda "nenhuma palavra mudou".** Compara a sequência de palavras de uma norma antes e depois de uma sessão de edição (versão no controle de versão contra a árvore de trabalho). Qualquer palavra alterada reprova.

**Execução segura.** As ferramentas só mostram o diff por padrão; gravar exige pedido explícito.

**Critério de "concluída".** Lint sem erros, zero divergências sem explicação contra o PDF registrado e nenhum marcador de imagem pendente.

**Restrições do projeto** (decisões do autor): o repositório é compartilhado e não pode ganhar dependências de instalação; o `AGENTS.md` fica enxuto, com a regra de validação em `CONTRIBUTING.md`; ferramentas que exigem PDF e poppler ficam fora do repositório.

## Testing Decisions

**O que faz um bom teste aqui:** exercita o comportamento externo (texto entra, texto e relatório saem) e as propriedades que importam (idempotência; nenhuma palavra muda), nunca detalhes de implementação. Não depende de PDF nem de poppler, exceto o teste de integração do adaptador.

**Ponto de teste principal (núcleo puro):** pares de arquivos pequenos de entrada e saída esperada, mais três propriedades:
- o normalizador é idempotente;
- o normalizador não altera a sequência de palavras;
- essa segunda propriedade também roda contra **todas as 215 normas** do acervo, sem PDFs (teste de corpus rápido).

**O verificador** é testado com pares sintéticos de "texto do PDF por página" e Markdown que cobrem: bloco removido de propósito, cabeçalho de página, palavra partida provada pelo PDF, palavra partida não provada, palavra trocada, alínea com letra diferente e página sem divergência.

**Lint:** teste unitário da regra de marcador de imagem sobrando, com texto de exemplo.

**Segundo ponto de teste (adaptador):** um único teste de integração, local, com o PDF real do CPC 02. Valores esperados: 26 imagens de logo repetidas, 1 figura real na página 22, 297 palavras do bloco "Termos de uso" fora do Markdown e similaridade de palavras acima de 97%. Esse teste não roda no repositório nem no CI, porque o PDF e o poppler ficam fora dele.

**Prior art:** o repositório não tem testes automatizados; há apenas lints (`lint-normas`, `lint-site`, `verificar-contraste`) e o teste de navegador em `wikistandards-tools`. Esta entrega introduz os primeiros testes com o executor de testes nativo do Node, sem dependências. Os testes negativos já feitos à mão nos lints (quebrar um valor de propósito e conferir que a validação reprova) são o modelo do estilo.

## Out of Scope

- Detecção automática de tachado (`<del>`). Hipótese a sondar depois: ler os traços vetoriais do PDF com PyMuPDF. A conferência e a contagem de tachados continuam manuais.
- Trocar o conversor de PDF para Markdown (a suspeita de que o marcador vem do Docling não foi verificada).
- Obter PDFs para as 23 normas sem fonte local (192 PDFs para 215 normas) e suporte a DOCX (não há nenhum).
- Gerar a hierarquia de headings a partir do sumário, tabelas e o topo editorial padrão; continuam sendo trabalho do LLM ou humano sobre o resíduo.
- Qualquer mudança no texto normativo, que segue proibida.
- O verificador de normas novas ou revisadas nos órgãos oficiais (web scraping) e a página "Últimas mudanças".
- Rodar o verificador de fidelidade no CI do repositório.

## Further Notes

- **Evidência de base:** a comparação do CPC 02 foi um protótipo de cerca de 30 linhas, só leitura. Ele já achou, em uma passada, defeitos que o lint não vê. A spec é essencialmente transformar esse protótipo em ferramenta permanente e acrescentar o normalizador.
- **Pontos para o humano decidir, já vistos no CPC 02:** "contabilizados" por "contabilizadas" e as alíneas (c)/(d) do PDF contra (a)/(b) do Markdown. Não está claro se são erros ou revisões legítimas; por isso o relatório os apresenta com contexto em vez de corrigir.
- **Risco principal:** a classificação logo contra figura pela página depende de um bom alinhamento entre PDF e Markdown; se o alinhamento falhar numa norma, a ferramenta deve preferir deixar o marcador e sinalizá-lo, e nunca removê-lo.
- **Ordem sugerida de entrega:** (1) núcleo do verificador com o CPC 02 como piloto, em modo só de leitura; (2) normalizador com o teste de corpus nas 215 normas; (3) proveniência no estado editorial; (4) lint mais estrito para marcador de imagem; (5) extração de figuras reais.
- **Publicação:** o autor optou por não publicar agora. O repositório do GitHub é público e tem Issues habilitadas só com os rótulos padrão, sem `ready-for-agent`; antes de publicar, criar o rótulo ou rodar a configuração oficial do tracker.
