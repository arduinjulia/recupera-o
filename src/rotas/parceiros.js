const express = require('express');

function rotasParceiros(servico) {
  const router = express.Router();

  router.post('/', async (req, res) => {
    const parceiro = await servico.criar(req.body);
    res.status(201).json(parceiro);
  });

  router.get('/:id', (req, res) => {
    const parceiro = servico.buscarPorId(Number(req.params.id));
    res.status(200).json(parceiro);
  });

  router.get('/', (req, res) => {
    res.status(200).json(servico.listar(req.query));
  });

  router.delete('/:id', (req, res) => {
    servico.excluir(Number(req.params.id));
    res.status(204).end();
  });

  router.patch('/:id', (req, res) => {
    res.status(200).json(servico.alterarAtivo(Number(req.params.id), req.body));
  });

  return router;
}

module.exports = { rotasParceiros };