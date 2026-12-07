const { test } = require('node:test');
const assert = require('node:assert');
const { subirApp } = require('./helpers');

test('GET /saude retorna 200 com status ok e versão', async () => {
  const app = await subirApp();
  try {
    const resposta = await fetch(`${app.url}/saude`);
    assert.strictEqual(resposta.status, 200);
    const corpo = await resposta.json();
    assert.deepStrictEqual(corpo, { status: 'ok', versao: '1.0.0' });
  } finally {
    app.fechar();
  }
});