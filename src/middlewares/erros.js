const { ErroApi, problema } = require('../util/erros');

function tratarErros(err, req, res, next) {
  let dados;

  if (err.type === 'entity.parse.failed') {
    dados = {                                                
      status: 400,
      code: 'json_invalido',
      title: 'JSON inválido',
      detail: 'O corpo da requisição não é um JSON válido.',
    };
  } else if (err instanceof ErroApi) {
    dados = { status: err.status, code: err.code, title: err.title, detail: err.detail, errors: err.errors };  } else {
    console.error(`[${req.correlationId}]`, err);
    dados = {                                                
      status: 500,
      code: 'erro_interno',
      title: 'Erro interno',
      detail: 'Ocorreu um erro inesperado.',
    };
  }

  res.status(dados.status)
    .type('application/problem+json')
    .json(problema(req, dados));
}

module.exports = tratarErros;