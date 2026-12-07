const express = require('express');
const correlacao = require('./middlewares/correlacao');
const tratarErros = require('./middlewares/erros');
const { ErroApi } = require('./util/erros');

function criarApp({ db, config }) {
  const app = express();

  app.use(correlacao);
  app.use(express.json());

  app.get('/saude', (req, res) => {
    res.status(200).json({ status: 'ok', versao: '1.0.0' });
  });

  app.use((req, res, next) => {
    next(new ErroApi(404, 'rota_nao_encontrada', 'Rota não encontrada',
      `A rota ${req.method} ${req.originalUrl} não existe.`));
  });

  app.use(tratarErros);

  return app;
}

module.exports = { criarApp };