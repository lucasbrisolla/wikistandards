# Prompt Editorial de Sessão

Use este prompt curto para iniciar novas sessões de revisão editorial no `wikistandards`.

Para escolher o arquivo da sessão, rode `npm run pendente` (ou `node scripts/lint-normas.mjs --pending`): ele mostra o próximo pendente e as pendências mecânicas.

```text
Vamos continuar o trabalho editorial na raiz deste repositório `wikistandards`.

Trabalhe diretamente nesta raiz.
Não procure outra pasta-base nem use cópias fora deste repositório, salvo se eu pedir explicitamente.
Não faça etapa de descoberta do projeto: assuma desde o início que a raiz atual é a base correta.
Não saia procurando nem lendo arquivos `.md` por conta própria para decidir o que revisar.
Não saia procurando `PDF`, `DOCX` ou outros arquivos de apoio de forma autônoma.
Só abra o arquivo Markdown alvo e os arquivos de apoio quando eu informar explicitamente os caminhos.
Se eu não informar o caminho do arquivo alvo ou dos apoios, peça esses caminhos em vez de procurar.

Use $revisao-editorial-normas.

Nesta sessão, quero trabalhar neste arquivo:
`[COLE O CAMINHO AQUI]`

Se houver arquivos de apoio, use estes:
- PDF: `[COLE O CAMINHO AQUI]`
- DOCX: `[COLE O CAMINHO AQUI]`

Trecho ou seção a revisar nesta sessão:
`[EX.: itens 21–50 / Apêndice A / seção Balanço Patrimonial]`
```
