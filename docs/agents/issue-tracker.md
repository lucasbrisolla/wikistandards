# Rastreador de issues: markdown local

Issues e specs deste repositório ficam em arquivos markdown dentro de `.scratch/`.

## Convenções

- Uma funcionalidade por pasta: `.scratch/<nome-da-funcionalidade>/`.
- A spec é `.scratch/<nome-da-funcionalidade>/spec.md`.
- Cada ticket de implementação é um arquivo próprio, `.scratch/<nome-da-funcionalidade>/issues/<NN>-<nome>.md`, numerado a partir de `01`; nunca um arquivo único com todos os tickets.
- O estado de triagem fica numa linha `Status:` perto do topo de cada arquivo (os valores estão em `triage-labels.md`).
- Comentários e histórico vão no fim do arquivo, sob o título `## Comments`.

## Quando uma skill diz "publique no rastreador"

Crie um arquivo novo em `.scratch/<nome-da-funcionalidade>/` (criando a pasta, se preciso).

## Quando uma skill diz "busque o ticket"

Leia o arquivo no caminho indicado. Normalmente o usuário passa o caminho ou o número do ticket.

## Operações de navegação (wayfinding)

Usadas pelo `/wayfinder`. O **mapa** é um arquivo com um arquivo **filho** por ticket.

- **Mapa:** `.scratch/<esforço>/map.md` (corpo com Notes / Decisions-so-far / Fog).
- **Ticket filho:** `.scratch/<esforço>/issues/NN-<nome>.md`, numerado a partir de `01`, com a pergunta no corpo. Uma linha `Type:` registra o tipo (`research`/`prototype`/`grilling`/`task`); uma linha `Status:` registra `claimed`/`resolved`.
- **Bloqueio:** uma linha `Blocked by: NN, NN` perto do topo. O ticket fica livre quando todos os arquivos listados estão `resolved`.
- **Fronteira:** procure em `.scratch/<esforço>/issues/` os arquivos abertos, sem bloqueio e sem dono; o de menor número primeiro.
- **Pegar:** grave `Status: claimed` antes de começar.
- **Resolver:** acrescente a resposta sob `## Answer`, grave `Status: resolved` e acrescente um ponteiro (resumo + link) em Decisions-so-far no `map.md`.
