# ADR-02 — Estratégia de testes

- **Status:** aceito
- **Data:** 07/12/2026

## Contexto
Os testes não podem usar a internet, e eu precisava testar quando a ViaCEP falha, o que não dá para fazer com ela de verdade.

## Alternativas consideradas
- Jest: muito usado, mas é uma dependência a mais.
- Usar a ViaCEP real: a prova proíbe e eu não conseguiria simular falhas.

## Decisão
Usei o `node:test`, que já vem no Node, com um banco em memória novo em cada teste. Para a ViaCEP, criei um servidor falso local que responde o que cada teste precisa (sucesso, erro 500, demora...).

## Consequências
- Os testes rodam rápido e sem internet.
- Preciso lembrar de fechar o servidor e o banco no fim de cada teste.