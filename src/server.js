const { lerConfig } = require('./config');
const { abrirBanco } = require('./db/conexao');
const { criarApp } = require('./app');

const config = lerConfig();
const db = abrirBanco(config.databasePath);
const app = criarApp({ db, config });

app.listen(config.porta, () => {
  console.log(`Servidor rodando na porta ${config.porta}`);
});