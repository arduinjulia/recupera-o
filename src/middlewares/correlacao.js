const { randomUUID } = require('node:crypto');

function correlacao(req, res, next) {
  req.correlationId = randomUUID();
  res.setHeader('X-Correlation-ID', req.correlationId);
  next();
}

module.exports = correlacao;