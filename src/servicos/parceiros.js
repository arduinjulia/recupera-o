const { ErroApi } = require('../util/erros');
const { validarParceiro } = require('../util/validacao');
const { buscarCep } = require('../clientes/viacep');

function criarServicoParceiros({ repo, config }) {
  return {
    async criar(corpo) {
      const erros = validarParceiro(corpo);
      if (erros.length > 0) {
        throw new ErroApi(422, 'validacao_falhou', 'Validação falhou',
          'Um ou mais campos são inválidos.', erros);
      }

      const endereco = await buscarCep(corpo.cep, {
        baseUrl: config.viacepBaseUrl,
        timeoutMs: config.httpTimeoutMs,
      });

      const agora = new Date().toISOString();
      return repo.inserir({
        nome: corpo.nome.trim(),
        email: corpo.email.toLowerCase(),
        cep: corpo.cep,
        ...endereco,
        complemento: corpo.complemento,
        criado_em: agora,
        atualizado_em: agora,
      });
    },

    buscarPorId(id) {
      const parceiro = repo.buscarPorId(id);
      if (!parceiro) {
        throw new ErroApi(404, 'parceiro_nao_encontrado', 'Recurso não encontrado',
          `O parceiro ${id} não existe.`);
      }
      return parceiro;
    },
  };
}

module.exports = { criarServicoParceiros };