const { once } = require('node:events');
const { criarApp } = require('../../src/app');
const { abrirBanco } = require('../../src/db/conexao');

async function subirApp(configExtra = {}) {
  const db = abrirBanco(':memory:');
  const config = { viacepBaseUrl: 'http://127.0.0.1:1', httpTimeoutMs: 500, ...configExtra };
  const server = criarApp({ db, config }).listen(0);
  await once(server, 'listening');
  const url = `http://localhost:${server.address().port}`;

  return {
    url,
    db,
    fechar: () => { server.close(); db.close(); },
  };
}

module.exports = { subirApp };