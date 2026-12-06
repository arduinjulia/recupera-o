const { test } = require('node:test');
const assert = require('node:assert');
const app = require('../../src/app');

test('JSON malformado retorna 400 json_invalido em Problem Details', async () => {
  const server = app.listen(0);
  const porta = server.address().port;
  try {
    const resposta = await fetch(`http://localhost:${porta}/qualquer`, {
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
    server.close();
  }
}); 