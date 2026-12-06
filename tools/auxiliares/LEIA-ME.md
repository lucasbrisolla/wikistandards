# Auxiliares (04/12/2026): scripts soltos da sessão dos CPC 38 a 50

Sem testes, sem garantia: servem de modelo. O diretório de PDFs vem de `PDF_DIR` (ou do padrão em `fonte.mjs`) e `/tmp/div.json` é o arquivo de passagem entre `div.mjs` e `sup.py`.

- `div.mjs <CPC_NN> "CPC NN"`: roda o verificador e grava as divergências sem explicação em JSON (o caminho do JSON está dentro; ajuste). Usar com `MAX_D=30000` em norma grande.
- `sup.py <CPC_NN>`: lê esse JSON e troca "palavra N" (chamada de nota colada no PDF: "imputado1") por `palavra<sup>N</sup>`. Só faz 1 ou 2 dígitos, na ordem do documento.
- `colspan.py <arquivo.md>`: tabela Markdown cujo cabeçalho repete a mesma célula em colunas vizinhas (célula mesclada que o Docling duplicou) vira HTML com `colspan`.
- `tb.py`: funções para refazer tabelas em HTML (`html`, `tabela_ano`, `subst_bloco`, `blocos`).
- `exemplo-tabelas-cpc32.py`, `exemplo-tabelas-cpc46.py`: como as tabelas dos exemplos foram refeitas (linhas copiadas do `pdftotext -layout` ou da imagem).
