# ADR-04 — Timeout e retentativas

- **Status:** aceito; ViaCEP implementada, webhook não implementado
- **Data:** 07/12/2026

## Contexto
A ViaCEP pode ficar lenta ou fora do ar. Sem limite de tempo, o cliente ficaria esperando para sempre.

## Alternativas consideradas
- Sem timeout: o cliente pode ficar travado.
- Repetir qualquer erro: um erro 400 nunca vai dar certo, então repetir não adianta.

## Decisão
Na ViaCEP: timeout de 3 segundos e só mais uma tentativa, apenas em falha de rede, timeout ou erro 500. Escolhi 3 segundos porque a ViaCEP costuma responder em menos de 1, então sobra folga. No webhook, a ideia seria tentar até 3 vezes, esperando cada vez mais entre as tentativas. Erro 400 e JSON inválido não são repetidos, porque tentar de novo daria o mesmo erro. No webhook, a espera entre as tentativas teria um valor aleatório somado (jitter), para várias falhas não tentarem todas ao mesmo tempo, e respeitaria o `Retry-After` quando o receptor mandar.

## Consequências
- O cliente recebe 503 rápido em vez de ficar esperando.
- O webhook ficou só na decisão.