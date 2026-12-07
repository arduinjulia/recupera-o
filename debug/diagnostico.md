# Diagnóstico dos defeitos

Como rodar todos os testes de debugging: `cd debug` e `python -m unittest -v`
(Python 3, só biblioteca padrão).

## D01 — Arredondamento de horas

**Sintoma:** o percentual do relatório aparecia como número em vez de texto
(`26.75` em vez de `"26.75"`, `100.0` em vez de `"100.00"`) e, em valores
terminados em meio, divergia da planilha (`3.12` em vez de `3.13`).

**Hipótese:** suspeitei que o problema estava no `round`, porque o sintoma aparecia justamente nos valores terminados em meio, e que a função devolvia número em vez de texto.

**Evidência:** experimentos no Python interativo e testes de reprodução.

| Experimento | Resultado | O que mostra |
| --- | --- | --- |
| `type(percentual(2675, 10000))` | `float` | A função devolve número, não texto com 2 casas |
| `(1 / 32) * 100` | `3.125` | A divisão está correta; o erro vem depois |
| `round(3.125, 2)` | `3.12` | O `round` não arredondou o meio para cima |
| `round(2.5)` e `round(3.5)` | `2` e `4` | O `round` do Python leva o meio para o número par (arredondamento bancário), não half-up |
| `Decimal(2.675)` | `2.67499999…` | O `float` não guarda exatamente muitos decimais; o valor real fica abaixo do meio |

Saída dos testes antes da correção (trecho):

```text
AssertionError: 26.75 != '26.75'
AssertionError: 3.12 != '3.13'
AssertionError: 0.62 != '0.63'
Ran 11 tests — FAILED (failures=11)
```

**Causa raiz:** três problemas combinados:
1. a função devolve `float`, e o contrato exige texto com duas casas;
2. o `round` do Python usa arredondamento para o par, e o contrato exige half-up;
3. o cálculo usa `float`, que não representa exatamente valores decimais, então
   mesmo um arredondamento correto poderia errar.

**Correção:** o cálculo passou a ser feito com `Decimal` a partir dos inteiros
(sem passar por `float`), arredondado com `quantize(Decimal("0.01"),
ROUND_HALF_UP)` e devolvido como `str`. Previstas igual a zero devolve `"0.00"`.
É a menor correção: a assinatura da função e a regra de zero foram mantidas.

**Testes:** reprodução (os 3 exemplos do enunciado), bordas (previstas zero,
0%, 100%, zero à direita como `"12.50"`, tipo de retorno) e casos adjacentes ao
arredondamento (`0.625 → "0.63"`, `1.875 → "1.88"`, `267.50`).

**Limitação:** a correção supõe que as entradas são inteiros (centésimos de
hora, como no contrato). Se alguém passar `float`, o problema de representação
voltaria.

**Commits:** `chore: codigo original do D01 (#11)` código original · `test(red): testes do D01 reproduzem tipo e arredondamento errados (#11)` test(red) · `fix(green): D01 usa Decimal com half-up e retorna texto (#11)` fix(green)