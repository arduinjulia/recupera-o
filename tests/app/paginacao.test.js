const { test } = require('node:test');
const assert = require('node:assert');
const { lerParametros, montarResposta } = require('../../src/util/paginacao');

const erroParametro = (err) => err.status === 400 && err.code === 'parametro_invalido';

test('sem parâmetros usa página 1 e tamanho padrão 10', () => {
  assert.deepStrictEqual(lerParametros({}), { pagina: 1, tamanho: 10, offset: 0 });
});

test('tamanho=1 é aceito', () => {
  assert.strictEqual(lerParametros({ tamanho: '1' }).tamanho, 1);
});

test('tamanho=50 é aceito', () => {
  assert.strictEqual(lerParametros({ tamanho: '50' }).tamanho, 50);
});

test('tamanho=51 é recusado com parametro_invalido', () => {
  assert.throws(() => lerParametros({ tamanho: '51' }), erroParametro);
});

test('tamanho=0 é recusado', () => {
  assert.throws(() => lerParametros({ tamanho: '0' }), erroParametro);
});

test('pagina=0 é recusada', () => {
  assert.throws(() => lerParametros({ pagina: '0' }), erroParametro);
});

test('pagina=abc é recusada', () => {
  assert.throws(() => lerParametros({ pagina: 'abc' }), erroParametro);
});

test('pagina=2.5 é recusada', () => {
  assert.throws(() => lerParametros({ pagina: '2.5' }), erroParametro);
});

test('pagina=2 com tamanho 10 dá offset 10', () => {
  assert.strictEqual(lerParametros({ pagina: '2', tamanho: '10' }).offset, 10);
});

test('total=0 dá total_paginas 0', () => {
  assert.strictEqual(montarResposta([], 0, 1, 10).paginacao.total_paginas, 0);
});

test('total=25 com tamanho 10 dá total_paginas 3', () => {
  assert.strictEqual(montarResposta([], 25, 1, 10).paginacao.total_paginas, 3);
});