const { test } = require('node:test');
const assert = require('node:assert');
const { abrirBanco } = require('../../src/db/conexao');

test('schema cria as 5 tabelas', () => {
  const db = abrirBanco(':memory:');
  const nomes = db.prepare("SELECT name FROM sqlite_master WHERE type = 'table'")
    .all()
    .map((linha) => linha.name);

  for (const tabela of ['parceiros', 'projetos', 'atividades', 'idempotencia', 'eventos']) { 
    assert.ok(nomes.includes(tabela), `tabela ${tabela} ausente`);
  }
  db.close();
});

test('banco recusa e-mail duplicado (RN-P01)', () => {
  const db = abrirBanco(':memory:');
  const inserir = db.prepare(`INSERT INTO parceiros
    (nome, email, cep, logradouro, bairro, cidade, uf, criado_em, atualizado_em)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`);
  const agora = new Date().toISOString();

  inserir.run('Org Fictícia A', 'contato@exemplo.test', '01001000',
    'Rua X', 'Centro', 'São Paulo', 'SP', agora, agora);

  assert.throws(() => {                                                   
    inserir.run('Org Fictícia B', 'contato@exemplo.test', '01001000',
      'Rua Y', 'Centro', 'São Paulo', 'SP', agora, agora);
    }, /UNIQUE constraint failed/);
  db.close();
});

test('banco recusa status de projeto inválido', () => {
  const db = abrirBanco(':memory:');
  const agora = new Date().toISOString();

  db.prepare(`INSERT INTO parceiros
    (nome, email, cep, logradouro, bairro, cidade, uf, criado_em, atualizado_em)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`)
    .run('Org Fictícia C', 'c@exemplo.test', '01001000',
      'Rua Z', 'Centro', 'São Paulo', 'SP', agora, agora);

  assert.throws(() => {
    db.prepare(`INSERT INTO projetos
      (parceiro_id, titulo, descricao, horas_previstas_centesimos, status, criado_em, atualizado_em)
      VALUES (?, ?, ?, ?, ?, ?, ?)`)
      .run(1, 'Projeto', 'Descrição do projeto', 100, 'qualquer', agora, agora);
    }, /CHECK constraint failed/);
  db.close();
});