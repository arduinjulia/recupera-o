const { test } = require('node:test');
const assert = require('node:assert');
const app = require('../../src/app');

test('GET /saude retorna 200 com status ok e versão', async () => {
  const server = app.listen(0);
  const porta = server.address().port;

  try {
    const resposta = await fetch(`http://localhost:${porta}/saude`);
    assert.strictEqual(resposta.status, 200);

    const corpo = await resposta.json();    
    assert.deepStrictEqual(corpo, { status: 'ok', versao: '1.0.0' });
  } finally {
    server.close();
  }
});