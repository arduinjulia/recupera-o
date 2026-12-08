# ADR-01 — Persistência e transações

- **Status:** aceito
- **Data:** 07/12/2026

## Contexto
Eu precisava guardar os dados de um jeito que não se perdesse quando o container reinicia, e garantir regras como e-mail único.

## Alternativas consideradas
- `better-sqlite3`: tem mais exemplos, mas precisa compilar e poderia dar erro no Windows ou no container.
- Conferir o e-mail só no código antes de salvar: não funciona se duas requisições chegarem juntas.

## Decisão
Usei SQLite com o `node:sqlite`, que já vem no Node. As regras importantes ficam no próprio banco: `UNIQUE` no e-mail, `CHECK` nos status e foreign keys ligadas.

Sobre transações:
- A RN-P07 é garantida pela ordem: a ViaCEP é consultada antes do `INSERT`, então se ela falhar nada fica gravado.
- O WAL e o `timeout` fazem uma escrita esperar a outra quando chegam juntas, em vez de dar erro.
- Na idempotência, a chave e o registro vão ser gravados na mesma transação (`BEGIN`/`COMMIT`), como explico no ADR-03.

## Consequências
- Mesmo se o código tiver um erro, o banco recusa dados inválidos.
- O banco fica em `/data`, que é um volume do container, então os dados continuam lá quando o container é recriado.
- O `node:sqlite` ainda não é totalmente estável nas versões LTS.