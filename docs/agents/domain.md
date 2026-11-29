# Documentos de domínio

Como as skills de engenharia leem a documentação de domínio deste repositório ao explorar o código.

## Antes de explorar, leia

- **`GLOSSARY.md`** na raiz do repositório.
- **`docs/adr/`**: os ADRs que tocam a área em que você vai trabalhar.

Se algum deles não existir, **siga em silêncio**: não aponte a ausência nem sugira criá-los de antemão. A skill `/domain-modeling` (alcançada por `/grill-with-docs` e `/improve-codebase-architecture`) cria os arquivos quando um termo ou uma decisão de fato se resolve.

## Estrutura (contexto único)

```
/
├── GLOSSARY.md
├── docs/adr/
│   └── 0001-<decisão>.md
├── normas/
└── scripts/
```

## Use o vocabulário do glossário

Quando o que você produz nomeia um conceito do domínio (título de ticket, proposta de refatoração, hipótese, nome de teste), use o termo como o `GLOSSARY.md` define. Não troque por sinônimos que o glossário evita.

Se o conceito ainda não está no glossário, isso é um sinal: ou você está inventando linguagem que o projeto não usa (reconsidere), ou há uma lacuna real (anote para `/domain-modeling`).

## Aponte conflitos com ADRs

Se o que você produz contradiz um ADR, diga isso explicitamente em vez de passar por cima:

> _Contradiz o ADR-0007 (…), mas vale reabrir porque…_
