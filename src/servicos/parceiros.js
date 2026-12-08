const { ErroApi } = require('../util/erros');
const { validarParceiro, validarPatchAtivo } = require('../util/validacao');
const { lerParametros, montarResposta } = require('../util/paginacao');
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
      try {
        return repo.inserir({
          nome: corpo.nome.trim(),
          email: corpo.email.toLowerCase(),
          cep: corpo.cep,
          ...endereco,
          complemento: corpo.complemento,
          criado_em: agora,
          atualizado_em: agora,
        });
      } catch (err) {
        if (err.message.includes('UNIQUE constraint failed')) {
          throw new ErroApi(409, 'email_em_uso', 'E-mail em uso',
            'Já existe um parceiro com este e-mail.');
        }
        throw err;
      }
    },

    buscarPorId(id) {
      const parceiro = repo.buscarPorId(id);
      if (!parceiro) {
        throw new ErroApi(404, 'parceiro_nao_encontrado', 'Recurso não encontrado',
          `O parceiro ${id} não existe.`);
      }
      return parceiro;
    },

    listar(query) {
      const { pagina, tamanho, offset } = lerParametros(query);

      let ativo;
      if (query.ativo !== undefined) {
        if (query.ativo !== 'true' && query.ativo !== 'false') {
          throw new ErroApi(400, 'parametro_invalido', 'Parâmetro inválido',
            'O parâmetro ativo aceita somente true ou false.');
        }
        ativo = query.ativo === 'true';
      }

      const filtros = { nome: query.nome, ativo };
      const dados = repo.listar(filtros, { tamanho, offset });
      const total = repo.contar(filtros);
      return montarResposta(dados, total, pagina, tamanho);
    },

    excluir(id) {
      this.buscarPorId(id);
      if (repo.contarProjetos(id) > 0) {
        throw new ErroApi(409, 'parceiro_com_projetos', 'Parceiro com projetos',
          `O parceiro ${id} tem projetos vinculados e não pode ser excluído.`);
      }
      repo.excluir(id);
    },

    alterarAtivo(id, corpo) {
      const erros = validarPatchAtivo(corpo);
      if (erros.length > 0) {
        throw new ErroApi(422, 'validacao_falhou', 'Validação falhou',
          'O corpo deve conter somente o campo ativo.', erros);
      }

      this.buscarPorId(id);

      if (corpo.ativo === false && repo.contarProjetosAtivos(id) > 0) {
        throw new ErroApi(409, 'parceiro_com_projetos_ativos', 'Parceiro com projetos ativos',
          `O parceiro ${id} tem projetos ativos e não pode ser desativado.`);
      }

      return repo.atualizarAtivo(id, corpo.ativo, new Date().toISOString());
    },
  };
}

module.exports = { criarServicoParceiros };