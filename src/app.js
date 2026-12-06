const express = require('express');

const app = express();

app.get('/saude', (req, res) => {
  res.status(200).json({ status: 'ok', versao: '1.0.0' });
});

module.exports = app;