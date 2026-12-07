function lerConfig(env = process.env) {
  return {
    porta: Number(env.PORT) || 8080,
    databasePath: env.DATABASE_PATH || './data/app.db',
    viacepBaseUrl: env.VIACEP_BASE_URL || 'https://viacep.com.br/ws',
    httpTimeoutMs: Number(env.HTTP_TIMEOUT_MS) || 3000,
  };
}

module.exports = { lerConfig };