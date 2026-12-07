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
    assert.strictEqual(endereco.cidade, 'São Paulo');  
    assert.strictEqual(mock.chamadas(), 2);             
  } finally {
    mock.fechar();
  }
});

test('500 persistente lança 503 depois de 2 tentativas', async () => {
  const mock = await criarMockViacep([respostas.erro500]);
  try {
    await assert.rejects(
      buscarCep('01001000', { baseUrl: mock.url, timeoutMs: 500 }),
      { status: 503, code: 'viacep_indisponivel' }
    );
    assert.strictEqual(mock.chamadas(), 2);
  } finally {
    mock.fechar();
  }
});

test('HTTP 400 lança 422 cep_invalido sem nova tentativa', async () => {
  const mock = await criarMockViacep([respostas.erro400]);
  try {
    await assert.rejects(
      buscarCep('01001000', { baseUrl: mock.url, timeoutMs: 500 }),
      { status: 422, code: 'cep_invalido' }
    );
    assert.strictEqual(mock.chamadas(), 1);
  } finally {
    mock.fechar();
  }
});