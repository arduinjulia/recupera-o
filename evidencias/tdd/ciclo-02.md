# Ciclo 02 — Nova tentativa da ViaCEP após erro 500 (integração)

- **Issue / requisito:** #4 · RN-P03 · seção 17.1, regra 5 (no máximo uma nova tentativa em falha de rede/5xx)
- **Teste:** `tests/app/viacep.test.js` — "ViaCEP com 500 seguido de sucesso faz uma nova tentativa (ciclo 02)"
- **Cenário:** mock da ViaCEP responde 500 na 1ª chamada e sucesso na 2ª
- **Comando:** `npm test`

## Red

**Commit:** `<hash>` — test(red): nova tentativa da ViaCEP apos 500 (#4)

```text
✖ ViaCEP com 500 seguido de sucesso faz uma nova tentativa (ciclo 02)
Error: Não foi possível consultar o CEP. Tente novamente.
  status: 503,
  code: 'viacep_indisponivel',
  title: 'Serviço de CEP indisponível',
  detail: 'Não foi possível consultar o CEP. Tente novamente.'
ℹ tests 23
ℹ pass 22
ℹ fail 1
```

**Motivo da falha:** Porque era feita uma chamada da API e assim que o retorno era 500 na primeira chamada, ele já lançava 503, sem tentar novamente.

## Green

**Commit:** `<hash>` — feat(green): nova tentativa da ViaCEP em falha de rede ou 5xx (#4)

A chamada ficou dentro de um for com 2 tentativas, se a primeira falhar, tenta novamente, e se falar de novo lança 503

```text
✔ ViaCEP com 500 seguido de sucesso faz uma nova tentativa (ciclo 02)
ℹ tests 23
ℹ pass 23
```

## Refactor

**Commit:** `<hash>` — refactor: junta as falhas transitorias da ViaCEP num unico ponto (#4)

O código que decide "tentar de novo ou desistir" estava repetido em dois lugares. Juntei num lugar só.