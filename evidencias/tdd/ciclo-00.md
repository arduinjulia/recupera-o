# Ciclo 00 — GET /saude

- **Issue / requisito:** #3 · RF-01
- **Teste:** `tests/app/saude.test.js` — "GET /saude retorna 200 com status ok e versão"
- **Comando:** `npm test`

## Red

**Commit:** `<hash>` — test(red): teste do GET /saude (#3)

### Falha 1 — sem `src/app.js`

```text
Error: Cannot find module '../../src/app'
ℹ tests 1
ℹ fail 1
```

**Motivo da falha:** Não encontrou o caminho pois ele não existia 

### Falha 2 — `src/app.js` sem a rota

```text
AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:
404 !== 200
ℹ tests 1
ℹ fail 1
```

**Motivo da falha:** Não deu status 200 pois a rota ainda não estava criada 

## Green

**Commit:** `<hash>` — feat(green): rota GET /saude (#3)

```text
✔ GET /saude retorna 200 com status ok e versão (59.1733ms)
ℹ tests 1
ℹ pass 1
```

## Refactor

Não houve: a implementação já é mínima.