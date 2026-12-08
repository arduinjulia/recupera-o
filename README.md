# Conecta Comunidade

API da iniciativa Conecta Comunidade, que aproxima projetos de extensão universitária de organizações comunitárias. Ela cadastra parceiros com consulta de CEP, administra projetos e atividades, gera relatórios de horas e publica eventos em um webhook.

## Requisitos de ambiente

- Node.js 24.18.1
- Docker
- Python 3 (só para os casos de debugging em debug/)

## Como rodar localmente

```bash
npm ci
npm start
```

Endereço: http://localhost:8080

## Executar com container
Construir a imagem:
```bash
docker build -f Containerfile -t conecta-comunidade .
```

Subir o container:
```bash
docker run --rm -p 8102:8080 -v conecta-data:/data --env-file .env.example conecta-comunidade
```

- `-p 8102:8080` → liga a porta 8102 do computador à porta 8080 de dentro do container, onde a API escuta.
- `-v conecta-data:/data` → Liga o volume conecta-data à pasta /data do container, onde fica o banco.
- `--env-file .env.example` → Carrega as variáveis de ambiente do arquivo .env.example, que só tem valores fictícios e seguros.

Acesse: http://localhost:8102/saude

O banco fica em `/data/app.db`. Como essa pasta é um volume, os dados continuam lá se o container for removido e recriado com o mesmo volume.

O container tem um healthcheck que consulta o `/saude` a cada 30 segundos. O `docker ps` mostra `(healthy)` quando a API está respondendo.


## Configuração

| Variável | Para que serve | Padrão |
| --- | --- | --- |
| `PORT` | É a porta em que a API fica esperando requisições | `8080` |
| `DATABASE_PATH` | É o caminho do arquivo do banco SQLite | `./data/app.db` (local) · `/data/app.db` (container) |
| `LIMITE_PAGINACAO` | É o tamanho da página quando o cliente não informa o tamanho nas listagens | `10` |
| `VIACEP_BASE_URL` | É o endereço da ViaCEP; nos testes, aponta para o servidor falso | `https://viacep.com.br/ws` |
| `HTTP_TIMEOUT_MS` | É o tempo máximo, em milissegundos, de espera pela ViaCEP | `3000` |

## Testes

```bash
npm test
```

Os testes não acessam a internet: a ViaCEP é simulada por um servidor local (`tests/app/mockViacep.js`), e cada teste usa um banco em memória.

Para rodar os testes do debugging (Python 3, só biblioteca padrão):

```bash
cd debug
python -m unittest -v
```
## Estrutura do projeto

```text
├── src/
│   ├── app.js            
│   ├── server.js
│   ├── config.js
│   ├── db/
│   ├── middlewares/
│   ├── rotas/
│   ├── servicos/
│   ├── repositorios/
│   ├── clientes/
│   └── util/        
├── tests/app/           
├── debug/              
├── docs/                 
├── evidencias/           
├── Containerfile
└── .env.example
```

## Documentação

- docs/spec.md: requisitos, regras de negócio e ambiguidades
- docs/plan.md: stack, arquitetura e modelo de dados
- docs/pesquisa.md: missões de pesquisa e decisões
- docs/adr/: decisões arquiteturais
- docs/tests.md: estratégia e matriz de testes

## Limitações conhecidas

Esta entrega priorizou a base da API, o cadastro de parceiros e a integração com a ViaCEP.

- **Parceiros:** o PUT (atualização com nova consulta de CEP) não foi implementado.
- **Projetos e atividades:** os CRUDs, as transições de status e o relatório não foram implementados. Eles estão especificados no `docs/spec.md` e no modelo de dados.
- **Idempotência e webhook:** ficaram só na decisão (ADR-03 e ADR-04) e no modelo de dados.
- **Debugging:** D01, D02 e D04 foram feitos, com testes e diagnóstico em `debug/diagnostico.md`. O D03 ficou de fora.
- **Autenticação:** a API não tem login. Qualquer cliente com acesso à rede pode chamar todos os endpoints. É um risco desta primeira versão.
- **Documentação:** OpenAPI, requisitos não funcionais e casos de uso não foram concluídos.