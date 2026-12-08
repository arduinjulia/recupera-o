# Estratégia e matriz de testes

## Estratégia
- **Unidade** (`node:test`): funções isoladas, sem servidor (ex.: paginação, cliente da ViaCEP).
- **Integração HTTP + banco**: o app sobe numa porta aleatória com banco SQLite em memória.
- **Integração externa**: a ViaCEP é simulada por um servidor local (`tests/app/mockViacep.js`); nenhum teste acessa a internet.
- **Debugging** (Python `unittest`): reprodução, bordas e regressão de D01, D02 e D04.

Como rodar: `npm test` (API) · `cd debug` e `python -m unittest -v` (debugging).

## Matriz

| Requisito | Risco | Nível | Caso | Arquivo |
| --- | --- | --- | --- | --- |
| RF-01 | API parece fora do ar | Integração | GET /saude retorna 200 com status e versão | tests/app/saude.test.js |
| Seção 10.3 | Resposta sem correlation ID | Integração | Header em sucesso, em 404 e ID do cliente ignorado | tests/app/correlacao.test.js |
| Seção 10.3, 15 | Erro fora do padrão ou expondo detalhes | Integração | JSON inválido → 400, rota inexistente → 404, 7 campos do Problem Details | tests/app/erros.test.js |
| Seção 10.4 | Página perde itens ou aceita parâmetro inválido | Unidade | Padrão, limites 1 e 50, página 0, texto, total_paginas | tests/app/paginacao.test.js |
| RN-P01, modelo de dados | Banco aceita dado inválido | Banco | Tabelas criadas, UNIQUE do e-mail, CHECK do status | tests/app/banco.test.js |
| RN-P02, RN-P03 | Falha da ViaCEP derruba a API ou trava | Unidade | Sucesso, inexistente, 400, 500, JSON inválido, timeout, queda, nova tentativa | tests/app/viacep.test.js |
| RF-02, RN-P01, RN-P07 | Parceiro salvo sem endereço ou e-mail duplicado | Integração | POST 201, nome curto → 422, ViaCEP fora → 503 sem gravar, e-mail repetido → 409 | tests/app/parceiros.test.js |
| RF-03 | Lista errada ou filtro inválido aceito | Integração | Lista vazia, tamanho=2, página além do fim, filtro por nome, ativo inválido → 400 | tests/app/parceiros.test.js |
| RF-04 | Busca devolve parceiro errado | Integração | GET por id, id inexistente → 404, id em texto | tests/app/parceiros.test.js |
| RF-06, RN-P05, RN-P06 | Desativar parceiro com projeto ativo | Integração | Desativa sem projetos, campo extra → 422, projeto ativo → 409, rascunho permite | tests/app/parceiros.test.js |
| RF-07, RN-P04 | Excluir parceiro com projeto | Integração | DELETE 204, inexistente → 404, com projeto → 409 | tests/app/parceiros.test.js |
| D01 | Percentual com arredondamento errado | Unidade | Exemplos do enunciado, bordas e valores terminados em meio | debug/test_d01_percentual.py |
| D02 | Paginação perde o primeiro item | Unidade | Primeira, segunda e última página, além do fim, inválidos | debug/test_d02_paginacao.py |
| D04 | Duas reservas simultâneas aceitas | Concorrência | Threads com barreira, conflito sequencial, adjacentes, salas diferentes | debug/test_d04_agenda.py |

