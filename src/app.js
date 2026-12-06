const express = require('express');
const correlacao = require('./middlewares/correlacao');
const tratarErros = require('./middlewares/erros');


const app = express();

app.use(correlacao);
app.use(express.json());



app.get('/saude', (req, res) => {
  res.status(200).json({ status: 'ok', versao: '1.0.0' });
});

app.use(tratarErros);

module.exports = app;