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

    montarFiltro({ nome, ativo }) {
        const condicoes = [];
        const valores = [];
        if (nome !== undefined) {
            condicoes.push('nome LIKE ?');
            valores.push(`%${nome}%`);
        }
        if (ativo !== undefined) {
            condicoes.push('ativo = ?');
            valores.push(ativo ? 1 : 0);
        }
        const where = condicoes.length ? `WHERE ${condicoes.join(' AND ')}` : '';
        return { where, valores };
        },

        listar(filtros, { tamanho, offset }) {
        const { where, valores } = this.montarFiltro(filtros);
        const linhas = db.prepare(
            `SELECT * FROM parceiros ${where} ORDER BY id LIMIT ? OFFSET ?`
        ).all(...valores, tamanho, offset);
        return linhas.map((l) => ({ ...l, ativo: l.ativo === 1 }));
        },

        contar(filtros) {
        const { where, valores } = this.montarFiltro(filtros);
        return db.prepare(`SELECT COUNT(*) AS n FROM parceiros ${where}`).get(...valores).n;
    },

    contarProjetos(id) {
            return db.prepare('SELECT COUNT(*) AS n FROM projetos WHERE parceiro_id = ?').get(id).n;
        },
        excluir(id) {
        db.prepare('DELETE FROM parceiros WHERE id = ?').run(id);
    },

        contarProjetosAtivos(id) {
      return db.prepare(
        "SELECT COUNT(*) AS n FROM projetos WHERE parceiro_id = ? AND status = 'ativo'"
      ).get(id).n;
    },

    atualizarAtivo(id, ativo, agora) {
      db.prepare('UPDATE parceiros SET ativo = ?, atualizado_em = ? WHERE id = ?')
        .run(ativo ? 1 : 0, agora, id);
      return this.buscarPorId(id);
    },
  };
}


module.exports = { criarRepositorioParceiros };