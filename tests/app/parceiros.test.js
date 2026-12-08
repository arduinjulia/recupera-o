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
    assert.strictEqual(resposta.status, 409);                 
    const corpo = await resposta.json();
    assert.strictEqual(corpo.code, 'email_em_uso');          
  } finally {
    app.fechar();
    mock.fechar();
  }
});

async function criarVarios(url, quantidade) {
  for (let i = 1; i <= quantidade; i++) {
    await postarParceiro(url, { ...parceiroValido, nome: `Org Fictícia ${i}`, email: `org${i}@exemplo.test` });
  }
}

async function listar(url, parametros = '') {
  const resposta = await fetch(`${url}/parceiros${parametros}`);
  return { status: resposta.status, corpo: await resposta.json() };
}

test('lista vazia retorna dados [] e total 0', async () => {
  const app = await subirApp();
  try {
    const { status, corpo } = await listar(app.url);
    assert.strictEqual(status, 200);
    assert.deepStrictEqual(corpo.dados, []);
    assert.strictEqual(corpo.paginacao.total, 0);
    assert.strictEqual(corpo.paginacao.total_paginas, 0);
  } finally {
    app.fechar();
  }
});

test('lista com tamanho=2 pagina os resultados', async () => {
  const mock = await criarMockViacep([respostas.sucesso]);
  const app = await subirApp({ viacepBaseUrl: mock.url });
  try {
    await criarVarios(app.url, 3);
    const pagina1 = await listar(app.url, '?tamanho=2');
    assert.strictEqual(pagina1.corpo.dados.length, 2);
    assert.strictEqual(pagina1.corpo.paginacao.total, 3);
    assert.strictEqual(pagina1.corpo.paginacao.total_paginas, 2);

    const pagina2 = await listar(app.url, '?tamanho=2&pagina=2');
    assert.strictEqual(pagina2.corpo.dados.length, 1);
  } finally {
    app.fechar();
    mock.fechar();
  }
});

test('página além do fim retorna 200 com dados vazios', async () => {
  const mock = await criarMockViacep([respostas.sucesso]);
  const app = await subirApp({ viacepBaseUrl: mock.url });
  try {
    await criarVarios(app.url, 3);
    const { status, corpo } = await listar(app.url, '?pagina=5');
    assert.strictEqual(status, 200);
    assert.deepStrictEqual(corpo.dados, []);
    assert.strictEqual(corpo.paginacao.total, 3);
  } finally {
    app.fechar();
    mock.fechar();
  }
});

test('filtro por nome ignora maiúsculas', async () => {
  const mock = await criarMockViacep([respostas.sucesso]);
  const app = await subirApp({ viacepBaseUrl: mock.url });
  try {
    await criarVarios(app.url, 3);
    const { corpo } = await listar(app.url, '?nome=ORG');
    assert.strictEqual(corpo.paginacao.total, 3);
  } finally {
    app.fechar();
    mock.fechar();
  }
});

test('filtro ativo inválido retorna 400 parametro_invalido', async () => {
  const app = await subirApp();
  try {
    const { status, corpo } = await listar(app.url, '?ativo=talvez');
    assert.strictEqual(status, 400);
    assert.strictEqual(corpo.code, 'parametro_invalido');
  } finally {
    app.fechar();
  }
});test('DELETE /parceiros/{id} retorna 204 e o parceiro deixa de existir', async () => {
  const mock = await criarMockViacep([respostas.sucesso]);
  const app = await subirApp({ viacepBaseUrl: mock.url });
  try {
    const criado = await (await postarParceiro(app.url, parceiroValido)).json();
    const resposta = await fetch(`${app.url}/parceiros/${criado.id}`, { method: 'DELETE' });
    assert.strictEqual(resposta.status, 204);
    const depois = await fetch(`${app.url}/parceiros/${criado.id}`);
    assert.strictEqual(depois.status, 404);
  } finally {
    app.fechar();
    mock.fechar();
  }
});

test('DELETE de parceiro inexistente retorna 404', async () => {
  const app = await subirApp();
  try {
    const resposta = await fetch(`${app.url}/parceiros/999`, { method: 'DELETE' });
    assert.strictEqual(resposta.status, 404);
  } finally {
    app.fechar();
  }
});

test('parceiro com projeto não pode ser excluído (RN-P04)', async () => {
  const mock = await criarMockViacep([respostas.sucesso]);
  const app = await subirApp({ viacepBaseUrl: mock.url });
  try {
    const criado = await (await postarParceiro(app.url, parceiroValido)).json();
    const agora = new Date().toISOString();
    app.db.prepare(`INSERT INTO projetos
      (parceiro_id, titulo, descricao, horas_previstas_centesimos, status, criado_em, atualizado_em)
      VALUES (?, ?, ?, ?, ?, ?, ?)`)
      .run(criado.id, 'Projeto Fictício', 'Descrição fictícia', 100, 'rascunho', agora, agora);

    const resposta = await fetch(`${app.url}/parceiros/${criado.id}`, { method: 'DELETE' });
    assert.strictEqual(resposta.status, 409);
    const corpo = await resposta.json();
    assert.strictEqual(corpo.code, 'parceiro_com_projetos');
  } finally {
    app.fechar();
    mock.fechar();
  }
});

function inserirProjeto(db, parceiroId, status) {
  const agora = new Date().toISOString();
  db.prepare(`INSERT INTO projetos
    (parceiro_id, titulo, descricao, horas_previstas_centesimos, status, criado_em, atualizado_em)
    VALUES (?, ?, ?, ?, ?, ?, ?)`)
    .run(parceiroId, 'Projeto Fictício', 'Descrição fictícia', 100, status, agora, agora);
}

function patchAtivo(url, id, corpo) {
  return fetch(`${url}/parceiros/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(corpo),
  });
}

test('PATCH desativa parceiro sem projetos', async () => {
  const mock = await criarMockViacep([respostas.sucesso]);
  const app = await subirApp({ viacepBaseUrl: mock.url });
  try {
    const criado = await (await postarParceiro(app.url, parceiroValido)).json();
    const resposta = await patchAtivo(app.url, criado.id, { ativo: false });
    assert.strictEqual(resposta.status, 200);
    assert.strictEqual((await resposta.json()).ativo, false);
  } finally {
    app.fechar();
    mock.fechar();
  }
});

test('PATCH com campo extra retorna 422 validacao_falhou', async () => {
  const mock = await criarMockViacep([respostas.sucesso]);
  const app = await subirApp({ viacepBaseUrl: mock.url });
  try {
    const criado = await (await postarParceiro(app.url, parceiroValido)).json();
    const resposta = await patchAtivo(app.url, criado.id, { ativo: false, nome: 'Outro nome' });
    assert.strictEqual(resposta.status, 422);
    assert.strictEqual((await resposta.json()).code, 'validacao_falhou');
  } finally {
    app.fechar();
    mock.fechar();
  }
});

test('PATCH com ativo em texto retorna 422', async () => {
  const mock = await criarMockViacep([respostas.sucesso]);
  const app = await subirApp({ viacepBaseUrl: mock.url });
  try {
    const criado = await (await postarParceiro(app.url, parceiroValido)).json();
    const resposta = await patchAtivo(app.url, criado.id, { ativo: 'false' });
    assert.strictEqual(resposta.status, 422);
  } finally {
    app.fechar();
    mock.fechar();
  }
});

test('PATCH não desativa parceiro com projeto ativo (RN-P05)', async () => {
  const mock = await criarMockViacep([respostas.sucesso]);
  const app = await subirApp({ viacepBaseUrl: mock.url });
  try {
    const criado = await (await postarParceiro(app.url, parceiroValido)).json();
    inserirProjeto(app.db, criado.id, 'ativo');
    const resposta = await patchAtivo(app.url, criado.id, { ativo: false });
    assert.strictEqual(resposta.status, 409);
    assert.strictEqual((await resposta.json()).code, 'parceiro_com_projetos_ativos');
  } finally {
    app.fechar();
    mock.fechar();
  }
});

test('PATCH desativa parceiro com projeto em rascunho (RN-P06)', async () => {
  const mock = await criarMockViacep([respostas.sucesso]);
  const app = await subirApp({ viacepBaseUrl: mock.url });
  try {
    const criado = await (await postarParceiro(app.url, parceiroValido)).json();
    inserirProjeto(app.db, criado.id, 'rascunho');
    const resposta = await patchAtivo(app.url, criado.id, { ativo: false });
    assert.strictEqual(resposta.status, 200);
  } finally {
    app.fechar();
    mock.fechar();
  }
});