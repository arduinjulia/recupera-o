const express = require('express');
const correlacao = require('./middlewares/correlacao');
const tratarErros = require('./middlewares/erros');
const { ErroApi } = require('./util/erros');
const { criarRepositorioParceiros } = require('./repositorios/parceiros');
const { criarServicoParceiros } = require('./servicos/parceiros');
const { rotasParceiros } = require('./rotas/parceiros');

function criarApp({ db, config }) {
  const app = express();

  app.use(correlacao);
  app.use(express.json());

  app.get('/saude', (req, res) => {
    res.status(200).json({ status: 'ok', versao: '1.0.0' });
  });

  const repoParceiros = criarRepositorioParceiros(db);
  const servicoParceiros = criarServicoParceiros({ repo: repoParceiros, config });
  app.use('/parceiros', rotasParceiros(servicoParceiros));

  app.use((req, res, next) => {
    next(new ErroApi(404, 'rota_nao_encontrada', 'Rota não encontrada',
      `A rota ${req.method} ${req.originalUrl} não existe.`));
  });

  app.use(tratarErros);

  return app;
}

module.exports = { criarApp };