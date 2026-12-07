const { test } = require('node:test');
const assert = require('node:assert');
const { buscarCep } = require('../../src/clientes/viacep');
const { criarMockViacep, respostas } = require('./mockViacep');

test('CEP inexistente (erro: true) lança 422 cep_invalido', async () => {
  const mock = await criarMockViacep([respostas.inexistente]);
  try {
    await assert.rejects(
      buscarCep('99999999', { baseUrl: mock.url, timeoutMs: 500 }),
      (err) => err.status === 422 && err.code === 'cep_invalido'
    );
  } finally {
    mock.fechar();
  }
});

test('ViaCEP com 500 seguido de sucesso faz uma nova tentativa (ciclo 02)', async () => {
  const mock = await criarMockViacep([respostas.erro500, respostas.sucesso]);
  try {
    const endereco = await buscarCep('01001000', { baseUrl: mock.url, timeoutMs: 500 });
    assert.strictEqual(endereco.cidade, 'São Paulo');   // ← lacuna
    assert.strictEqual(mock.chamadas(), 2);              // ← lacuna
  } finally {
    mock.fechar();
  }
});