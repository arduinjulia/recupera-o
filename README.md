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
| `PORT` | É a porta emq ue a API fica esperando requisições | `8080` |
| `DATABASE_PATH` | É o caminho do arquivo do banco SQLite | `./data/app.db` (local) · `/data/app.db` (container) |
| `LIMITE_PAGINACAO` | é o tamanho da página quando o cliente não informa o tamanho nas listagens. | `10` |

## Testes

`npm test`

## Estrutura do projeto

```text
├── src/
│   ├── app.js            
│   ├── server.js        
│   ├── db/               
│   ├── middlewares/      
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
- docs/constitution.md: regras invariantes do projeto
- docs/plan.md: stack, arquitetura e modelo de dados
- docs/pesquisa.md: missões de pesquisa e decisões
- docs/adr/: decisões arquiteturais
