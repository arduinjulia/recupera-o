const { test } = require('node:test');
const assert = require('node:assert');
const app = require('../../src/app');

test('toda resposta tem o header X-Correlation-ID', async () => {
  const server = app.listen(0);
  const porta = server.address().port;
  try {
    const resposta = await fetch(`http://localhost:${porta}/saude`);
    assert.ok(resposta.headers.get('x-correlation-id'), 'header X-Correlation-ID ausente');
  } finally {
    server.close();
  }
});

test('rota inexistente também tem o header X-Correlation-ID', async () => {
  const server = app.listen(0);
  const porta = server.address().port;
  try {
    const resposta = await fetch(`http://localhost:${porta}/nao-existe`);
    assert.ok(resposta.headers.get('x-correlation-id'));
  } finally {
    server.close();
  }
});

test('cada requisição recebe um correlation ID diferente', async () => {
  const server = app.listen(0);
  const porta = server.address().port;
  try {
    const r1 = await fetch(`http://localhost:${porta}/saude`);
    const r2 = await fetch(`http://localhost:${porta}/saude`);
    assert.notStrictEqual(
      r1.headers.get('x-correlation-id'),
      r2.headers.get('x-correlation-id')
    );
  } finally {
    server.close();
  }
});

test('ID enviado pelo cliente é ignorado e um novo é gerado (AMB-07)', async () => {
  const server = app.listen(0);
  const porta = server.address().port;
  try {
    const resposta = await fetch(`http://localhost:${porta}/saude`, {
      headers: { 'X-Correlation-ID': 'valor-do-cliente' },
    });
    const id = resposta.headers.get('x-correlation-id');
    assert.ok(id);
    assert.notStrictEqual(id, 'valor-do-cliente');
  } finally {
    server.close();
  }
});