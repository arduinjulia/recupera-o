function criarRepositorioParceiros(db) {
  return {
    inserir(p) {
      const resultado = db.prepare(`INSERT INTO parceiros
        (nome, email, cep, logradouro, bairro, cidade, uf, complemento, ativo, criado_em, atualizado_em)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`)
        .run(p.nome, p.email, p.cep, p.logradouro, p.bairro, p.cidade, p.uf,
          p.complemento ?? null, p.criado_em, p.atualizado_em);
      return this.buscarPorId(resultado.lastInsertRowid);
    },

    buscarPorId(id) {
      const linha = db.prepare('SELECT * FROM parceiros WHERE id = ?').get(id);
      return linha ? { ...linha, ativo: linha.ativo === 1 } : null;
    },
  };
}

module.exports = { criarRepositorioParceiros };