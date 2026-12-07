# Ciclo 01 — E-mail duplicado retorna 409 (regra de CRUD)

- **Issue / requisito:** #4 · RN-P01 · RF-02
- **Teste:** `tests/app/parceiros.test.js` — "e-mail duplicado retorna 409 email_em_uso (RN-P01, ciclo 01)"
- **Cenário:** dois `POST /parceiros` com o mesmo e-mail; o mock da ViaCEP responde sucesso nas duas chamadas
- **Comando:** `npm test`

## Red

**Commit:** `<hash>` — test(red): e-mail duplicado retorna 409 email_em_uso (#4)


```text
✖ e-mail duplicado retorna 409 email_em_uso (RN-P01, ciclo 01)
<se tiver: a linha da asserção, ex.: 500 !== 409>
ℹ tests 32
ℹ pass 31
ℹ fail 1
```

**Motivo da falha:** o banco recusava o segundo e-mail por causa do UNIQUE, mas a API não tratava esse erro

## Green

**Commit:** `<hash>` — feat(green): e-mail duplicado retorna 409 email_em_uso (#4)

Coloquei um try/catch em volta da gravação: quando o banco recusa por e-mail repetido, a API responde 409 email_em_uso.

```text
ℹ tests 32
ℹ pass 32
ℹ fail 0
```
