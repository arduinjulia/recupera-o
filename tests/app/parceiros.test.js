const { test } = require('node:test');
const assert = require('node:assert');
const { subirApp } = require('./helpers');
const { criarMockViacep, respostas } = require('./mockViacep');

const parceiroValido = {
  nome: 'Org Fictícia A',
  email: 'contato@exemplo.test',
  cep: '01001000',
};

function postarParceiro(url, corpo) {
  return fetch(`${url}/parceiros`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(corpo),
  });
}

test('POST /parceiros válido retorna 201 com endereço da ViaCEP', async () => {
  const mock = await criarMockViacep([respostas.sucesso]);
  const app = await subirApp({ viacepBaseUrl: mock.url });
  try {
    const resposta = await postarParceiro(app.url, parceiroValido);
    assert.strictEqual(resposta.status, 201);
    const corpo = await resposta.json();
    assert.strictEqual(corpo.cidade, 'São Paulo');
    assert.strictEqual(corpo.ativo, true);
  } finally {
    app.fechar();
    mock.fechar();
  }
});

test('GET /parceiros/{id} devolve o parceiro criado', async () => {
  const mock = await criarMockViacep([respostas.sucesso]);
  const app = await subirApp({ viacepBaseUrl: mock.url });
  try {
    const criado = await (await postarParceiro(app.url, parceiroValido)).json();
    const resposta = await fetch(`${app.url}/parceiros/${criado.id}`);
    assert.strictEqual(resposta.status, 200);
    const corpo = await resposta.json();
    assert.strictEqual(corpo.email, 'contato@exemplo.test');
  } finally {
    app.fechar();
    mock.fechar();
  }
});

test('GET /parceiros/{id} inexistente retorna 404 parceiro_nao_encontrado', async () => {
  const app = await subirApp();
  try {
    const resposta = await fetch(`${app.url}/parceiros/999`);
    assert.strictEqual(resposta.status, 404);
    const corpo = await resposta.json();
    assert.strictEqual(corpo.code, 'parceiro_nao_encontrado');
  } finally {
    app.fechar();
  }
});

test('GET /parceiros/abc não retorna 500', async () => {
  const app = await subirApp();
  try {
    const resposta = await fetch(`${app.url}/parceiros/abc`);
    assert.strictEqual(resposta.status, 404);
  } finally {
    app.fechar();
  }
});

test('POST com nome curto retorna 422 validacao_falhou com o campo nome', async () => {
  const app = await subirApp();
  try {
    const resposta = await postarParceiro(app.url, { ...parceiroValido, nome: 'ab' });
    assert.strictEqual(resposta.status, 422);
    const corpo = await resposta.json();
    assert.strictEqual(corpo.code, 'validacao_falhou');
    assert.ok(corpo.errors.some((e) => e.field === 'nome'));
  } finally {
    app.fechar();
  }
});

test('ViaCEP indisponível retorna 503 e não grava o parceiro (RN-P07)', async () => {
  const mock = await criarMockViacep([respostas.erro500]);
  const app = await subirApp({ viacepBaseUrl: mock.url });
  try {
    const resposta = await postarParceiro(app.url, parceiroValido);
    assert.strictEqual(resposta.status, 503);
    const total = app.db.prepare('SELECT COUNT(*) AS n FROM parceiros').get().n;
    assert.strictEqual(total, 0);
  } finally {
    app.fechar();
    mock.fechar();
  }
});

test('e-mail duplicado retorna 409 email_em_uso (RN-P01, ciclo 01)', async () => {
  const mock = await criarMockViacep([respostas.sucesso]);
  const app = await subirApp({ viacepBaseUrl: mock.url });
  try {
    await postarParceiro(app.url, parceiroValido);
    const resposta = await postarParceiro(app.url, { ...parceiroValido, nome: 'Org Fictícia B' });
    assert.strictEqual(resposta.status, 409);                 // ← lacuna
    const corpo = await resposta.json();
    assert.strictEqual(corpo.code, 'email_em_uso');           // ← lacuna
  } finally {
    app.fechar();
    mock.fechar();
  }
});