const { ErroApi } = require('./erros');

const TAMANHO_PADRAO = Number(process.env.LIMITE_PAGINACAO) || 10;
const TAMANHO_MAXIMO = 50;

function inteiroPositivo(valor, nome) {
  if (!/^\d+$/.test(valor)) {
    throw new ErroApi(400, 'parametro_invalido', 'Parâmetro inválido',
      `O parâmetro ${nome} deve ser um número inteiro.`);
  }
  return Number(valor);
}

function lerParametros(query) {
  const pagina = query.pagina === undefined ? 1 : inteiroPositivo(query.pagina, 'pagina');
  const tamanho = query.tamanho === undefined ? TAMANHO_PADRAO : inteiroPositivo(query.tamanho, 'tamanho'); // ← lacuna

  if (pagina < 1) {                                                         
    throw new ErroApi(400, 'parametro_invalido', 'Parâmetro inválido',
      'O parâmetro pagina deve ser maior ou igual a 1.');
  }
  if (tamanho < 1 || tamanho > TAMANHO_MAXIMO) {                            
    throw new ErroApi(400, 'parametro_invalido', 'Parâmetro inválido',
      `O parâmetro tamanho deve estar entre 1 e ${TAMANHO_MAXIMO}.`);
  }

  const offset = (pagina - 1) * tamanho;                                    

  return { pagina, tamanho, offset };
}

function montarResposta(dados, total, pagina, tamanho) {
  return {
    dados,
    paginacao: {
      pagina,                                    
      tamanho,                                   
      total,                                     
      total_paginas: Math.ceil(total / tamanho), 
    },
  };
}

module.exports = { lerParametros, montarResposta };