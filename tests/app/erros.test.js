const { test } = require('node:test');
const assert = require('node:assert');
const { subirApp } = require('./helpers');

test('JSON malformado retorna 400 json_invalido em Problem Details', async () => {
  const app = await subirApp();
  try {
    const resposta = await fetch(`${app.url}/qualquer`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{quebrado',
    });
    assert.strictEqual(resposta.status, 400);
    assert.ok(resposta.headers.get('content-type').includes('application/problem+json'));

    const corpo = await resposta.json();
    assert.strictEqual(corpo.code, 'json_invalido');

    for (const campo of ['type', 'title', 'status', 'detail', 'instance', 'code', 'correlation_id']) {
      assert.ok(campo in corpo, `campo ${campo} ausente`);
    }

    assert.strictEqual(corpo.correlation_id, resposta.headers.get('x-correlation-id'));
  } finally {
    app.fechar();
  }
});

test('rota inexistente retorna 404 rota_nao_encontrada em Problem Details', async () => {
  const app = await subirApp();
  try {
    const resposta = await fetch(`${app.url}/nao-existe`);
    assert.strictEqual(resposta.status, 404);
    assert.ok(resposta.headers.get('content-type').includes('application/problem+json'));
    const corpo = await resposta.json();
    assert.strictEqual(corpo.code, 'rota_nao_encontrada');
  } finally {
    app.fechar();
  }
});