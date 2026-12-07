const { ErroApi } = require('../util/erros');

const cepInvalido = () => new ErroApi(422, 'cep_invalido', 'CEP inválido',
  'O CEP informado não existe.');
const indisponivel = () => new ErroApi(503, 'viacep_indisponivel',
  'Serviço de CEP indisponível', 'Não foi possível consultar o CEP. Tente novamente.');

async function buscarCep(cep, { baseUrl, timeoutMs }) {
  const url = `${baseUrl}/${cep}/json/`;

  for (let tentativa = 1; tentativa <= 2; tentativa++) {
    const ultima = tentativa === 2;

    let resposta = null;
    try {
      resposta = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) });
    } catch {
    }

    const falhaTransitoria = resposta === null || resposta.status >= 500;
    if (falhaTransitoria) {
      if (ultima) throw indisponivel();
      continue;
    }

    if (resposta.status === 400) throw cepInvalido();
    if (!resposta.ok) throw indisponivel();

    let dados;
    try {
      dados = await resposta.json();
    } catch {
      throw indisponivel();
    }

    if (dados.erro === true || dados.erro === 'true') throw cepInvalido();

    return {
      logradouro: dados.logradouro,
      bairro: dados.bairro,
      cidade: dados.localidade,
      uf: dados.uf,
    };
  }
}

module.exports = { buscarCep };