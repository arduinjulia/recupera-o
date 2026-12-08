# ADR-03 — Idempotência

- **Status:** aceito, não implementado nesta entrega
- **Data:** 07/12/2026

## Contexto
Se o cliente repetir a mesma requisição de criação, não pode nascer um registro duplicado, nem quando as duas chegam ao mesmo tempo.

## Alternativas consideradas
- Conferir se a chave já existe antes de salvar: falha quando as duas requisições chegam juntas.
- Lock em memória: não funciona com mais de uma instância da aplicação.

## Decisão
Uma tabela `idempotencia` com chave primária `(rota, chave)`. Assim o próprio banco impede duas gravações com a mesma chave. Para saber se é a mesma requisição, comparo o corpo usando um hash SHA-256. Se a chave for a mesma mas o corpo for diferente, a resposta é 409 `idempotencia_conflito`. A chave e o registro seriam gravados na mesma transação, e a rota inclui o id, como `POST /projetos/7/atividades` (AMB-06).

## Consequências
- A regra fica garantida pelo banco.
- A tabela está no modelo de dados, mas não deu tempo de implementar o código.