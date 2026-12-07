const { ErroApi } = require('../util/erros');

const cepInvalido = () => new ErroApi(422, 'cep_invalido', 'CEP inválido',
  'O CEP informado não existe.');
const indisponivel = () => new ErroApi(503, 'viacep_indisponivel',
  'Serviço de CEP indisponível', 'Não foi possível consultar o CEP. Tente novamente.');

async function buscarCep(cep, { baseUrl, timeoutMs }) {
  const url = `${baseUrl}/${cep}/json/`;

  let resposta;
  try {
    resposta = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) });
  } catch {
    throw indisponivel();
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

module.exports = { buscarCep };