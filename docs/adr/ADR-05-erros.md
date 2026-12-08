# ADR-05 — Formato de erros

- **Status:** aceito
- **Data:** 07/12/2026

## Contexto
Todos os erros precisam sair no mesmo formato, e nenhum pode mostrar detalhes internos do sistema.

## Alternativas consideradas
- Um formato simples como `{ "erro": "..." }`: é o exemplo errado da seção 16 e não tem campos para rastrear o erro.
- Tratar o erro em cada rota: repetiria código.

## Decisão
Usei o Problem Details (RFC 9457), com `code` e `correlation_id`. Criei uma classe `ErroApi` e um middleware que transforma qualquer erro na resposta certa. Erro inesperado vira 500 com mensagem genérica, e o detalhe vai só para o log.

## Consequências
- Todos os erros saem iguais, sem repetir código.
- Com o correlation ID, dá para achar no log o erro que o cliente recebeu. 