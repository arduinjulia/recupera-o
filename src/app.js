const express = require('express');
const correlacao = require('./middlewares/correlacao');

const app = express();

app.use(correlacao);


app.get('/saude', (req, res) => {
  res.status(200).json({ status: 'ok', versao: '1.0.0' });
});

module.exports = app;