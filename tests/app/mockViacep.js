const http = require('node:http');
const { once } = require('node:events');

async function criarMockViacep(respostas) {
  let chamadas = 0;

  const server = http.createServer((req, res) => {
    const responder = respostas[Math.min(chamadas, respostas.length - 1)];
    chamadas++;
    responder(req, res);
  });

  server.listen(0);
  await once(server, 'listening');

  return {
    url: `http://127.0.0.1:${server.address().port}`,
    chamadas: () => chamadas,
    fechar: () => { server.closeAllConnections(); server.close(); },
  };
}

const respostas = {
  sucesso: (req, res) => {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      cep: '01001-000', logradouro: 'Praça da Sé', complemento: 'lado ímpar',
      bairro: 'Sé', localidade: 'São Paulo', uf: 'SP',
    }));
  },
  inexistente: (req, res) => {
    res.writeHead(200, { 'Content-Type': 'application/json' });   
    res.end(JSON.stringify({ erro: true }));                       
  },
  jsonInvalido: (req, res) => {
    res.writeHead(200, { 'Content-Type': 'application/json' });   
    res.end('isso não é json');                                    
  },
  erro500: (req, res) => {
    res.writeHead(500);                                            
    res.end();                                                     
  },
erro400: (req, res) => {
    res.writeHead(400);
    res.end();
  },
  demora: (req, res) => {
    setTimeout(() => respostas.sucesso(req, res), 2000).unref();
  },
  quedaConexao: (req, res) => {
    req.socket.destroy();
  },
};

module.exports = { criarMockViacep, respostas };