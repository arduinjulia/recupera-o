const { test } = require('node:test');
const assert = require('node:assert');
const { subirApp } = require('./helpers');

test('toda resposta tem o header X-Correlation-ID', async () => {
  const app = await subirApp();
  try {
    const resposta = await fetch(`${app.url}/saude`);
    assert.ok(resposta.headers.get('x-correlation-id'), 'header X-Correlation-ID ausente');
  } finally {
    app.fechar();
  }
});

test('rota inexistente também tem o header X-Correlation-ID', async () => {
  const app = await subirApp();
  try {
    const resposta = await fetch(`${app.url}/nao-existe`);
    assert.ok(resposta.headers.get('x-correlation-id'));
  } finally {
    app.fechar();
  }
});

test('cada requisição recebe um correlation ID diferente', async () => {
  const app = await subirApp();
  try {
    const r1 = await fetch(`${app.url}/saude`);
    const r2 = await fetch(`${app.url}/saude`);
    assert.notStrictEqual(
      r1.headers.get('x-correlation-id'),
      r2.headers.get('x-correlation-id')
    );
  } finally {
    app.fechar();
  }
});

test('ID enviado pelo cliente é ignorado e um novo é gerado (AMB-07)', async () => {
  const app = await subirApp();
  try {
    const resposta = await fetch(`${app.url}/saude`, {
      headers: { 'X-Correlation-ID': 'valor-do-cliente' },
    });
    const id = resposta.headers.get('x-correlation-id');
    assert.ok(id);
    assert.notStrictEqual(id, 'valor-do-cliente');
  } finally {
    app.fechar();
  }
});