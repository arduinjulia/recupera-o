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


## D02 — Paginação que perde registros

**Sintoma:** o primeiro registro de cada página desaparecia, inclusive na primeira página.

**Hipótese:** suspeitei de um erro no cálculo de onde cada página começa.

**Evidência:** testes de reprodução com uma lista de 25 itens (1 a 25), tamanho 10.

```text
AssertionError: Lists differ: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11] != [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
AssertionError: Lists differ: [22, 23, 24, 25] != [21, 22, 23, 24, 25]
KeyError: 'total_paginas'
AssertionError: ValueError not raised
Ran 19 tests — FAILED (failures=6, errors=2)
```

A primeira página trouxe o item 11, que é da segunda: todas as páginas estavam
deslocadas uma posição, e o item 21 sumia por completo.

**Causa raiz:**
1. o cálculo `inicio = (pagina - 1) * tamanho + 1` tinha um `+ 1` a mais. As listas
   em Python começam no índice 0, então a página 1 deve começar no índice 0;
2. a resposta não tinha `total_paginas`;
3. não havia validação de `pagina` e `tamanho`.

**Correção:** retirado o `+ 1` do início (a correção do bug em si), acrescentado
`total_paginas = math.ceil(total / tamanho)` e a validação: `pagina` inteiro ≥ 1 e
`tamanho` inteiro entre 1 e 50, com `ValueError` quando inválido.

**Validar parâmetros × página vazia válida:** `pagina=0` ou `tamanho=51` são pedidos
sem sentido, por isso geram erro (`ValueError`; na API, 400 `parametro_invalido`).
Já uma página além do fim é um pedido válido que só não tem itens: devolve `dados: []`
com os metadados corretos (na API, 200).

**Testes:** reprodução (primeira, segunda e última página), página além do fim,
`total_paginas` com lista vazia e parâmetros inválidos (`pagina=0`, `tamanho=0` e
`tamanho=51`). Os testes do D01 seguem verdes (regressão).

**Commits:** chore: codigo original do D02 (#11) código original · test(red): testes do D02 reproduzem item perdido e falta de validacao (#11) test(red) · fix(green): D02 corrige indice inicial e valida parametros (#11) fix(green)


## D04 — Check-then-act sob concorrência

**Sintoma:** duas requisições simultâneas conseguiam reservar a mesma sala no mesmo horário.

**Hipótese:** suspeitei que as duas threads passavam pela verificação de conflito antes de qualquer uma gravar a reserva.

**Evidência:** teste com duas threads sincronizadas por uma barreira
(`threading.Barrier(2)`), as duas tentando reservar o "Lab 1" das 10 às 11.

```text
AssertionError: Lists differ: ['ok', 'ok'] != ['conflito', 'ok']
Ran 23 tests — FAILED (failures=1)
```

Os testes de conflito sequencial, horários adjacentes e salas diferentes já
passavam: a regra de intervalos estava certa, e o defeito era só na concorrência.

**Causa raiz:** a operação verifica os conflitos e só depois grava, em duas etapas
separadas (check-then-act). Entre a verificação e a gravação, a outra thread passa
pela mesma verificação e também não encontra conflito, então as duas gravam.

**Correção:** um `threading.Lock` protegendo a operação inteira (verificar e gravar)
com `with self._lock:`. Assim, uma thread espera a outra terminar. O `with` libera
o lock mesmo quando a reserva é recusada com `ValueError`.

**Por que isso não substitui a constraint no banco da API:** o lock existe só na
memória de um processo. Com duas instâncias da API, cada uma teria o próprio lock e
elas não se enxergariam. A garantia que vale para todas as instâncias é a do banco
(constraint `UNIQUE`), como no e-mail único dos parceiros (ADR-01) e na idempotência
(ADR-03).

**Testes:** concorrência determinística com barreira, conflito sequencial, horários
adjacentes (`fim == inicio` é permitido) e salas diferentes no mesmo horário.

**Commits:** chore: codigo original do D04 (#11) código original · test(red) · fix(green): D04 protege reserva inteira com lock (#11) fix(green)

Por engano o teste foi commitado junto com a correção ao invés de em um commit separado antes 