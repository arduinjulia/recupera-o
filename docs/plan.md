## 1. Stack
| Item | Escolha | Por quê |
| --- | --- | --- |
| Linguagem | Node.js 24.18.1 | Já tive contato com Node na prova anterior |
| Framework HTTP | Express | Já usei na prova anterior |
| Banco | SQLite com node:sqlite | Sem dependência nativa, com transações e constraints reais |
| Testes | node:test + node:assert | Já vêm no Node, sem instalar nada |
| Cliente HTTP | fetch nativo + AbortSignal.timeout() | Timeout explícito sem biblioteca |
| Debugging | Python 3 + unittest | Biblioteca padrão, como a seção 21 pede | 
| Migração | Arquivo .sql executado na inicialização (CREATE TABLE IF NOT EXISTS) | Simples e reproduzível, sem ferramenta extra |
| Validação | Funções próprias | controle total sobre o formato do campo errors |
| Mocks ViaCEP e webhook | node:http: um servidor local | É exatamente o “receptor HTTP local controlado” da 19.3 |

## 2. Arquitetura
Caminho de uma requisição, de cima para baixo: 

```text
Cliente HTTP
    │
    ▼
Middleware   (correlation ID, leitura do JSON, tratamento de erros)
    │
    ▼
Rotas        (recebem a requisição e validam o formato)
    │
    ▼
Serviços     (aplicam as regras de negócio)
    │         │
    ▼         ▼
Repositórios   Clientes externos
(SQLite)       (ViaCEP, webhook)

Worker (processo separado) ──► tabela eventos ──► webhook
```

| Camada | Responsabilidade | Pasta |
| --- | --- | --- |
| Middleware | Gera o correlation ID, lê o JSON e se estiver quebrado, para e retorna 400 json_invalido e faz o tratamento de erros | src/middlewares/ |
| Rotas | Recebem a requisição, validam formato e campos e chamam o serviço | src/rotas/ |
| Serviços | Aplicam as regras de negócio (RN) | src/servicos/ |
| Repositórios | Executam o SQL no banco | src/repositorios/ |
| Clientes externos | Chamam a ViaCEP e o webhook com timeout | src/clientes/ |
| Worker | Lê os eventos pendentes da outbox e entrega no webhook | src/worker.js |

## 3. Modelo de dados
Todos os instantes são guardados como texto ISO-8601 em UTC. Horas são `INTEGER` (centésimos)

### parceiros
| Coluna | Tipo | Restrições | Observação |
| --- | --- | --- | --- |
| id | INTEGER | PK, autoincremento | |
| nome | TEXT | NOT NULL | 3..100 caracteres, validado na aplicação |
| email | TEXT | NOT NULL, UNIQUE | Guardado em letras minúsculas |
| cep | TEXT | NOT NULL, CHECK (length(cep) = 8) | Sem máscara |
| logradouro | TEXT | NOT NULL | Preenchido pela ViaCEP |
| bairro | TEXT | NOT NULL | Preenchido pela ViaCEP |
| cidade | TEXT | NOT NULL | Preenchido pela ViaCEP |
| uf | TEXT | NOT NULL | Preenchido pela ViaCEP |
| complemento | TEXT | | Opcional, até 120 caracteres |
| ativo | INTEGER | NOT NULL, CHECK (ativo IN (0, 1)), DEFAULT 1 | |
| criado_em | TEXT | NOT NULL | UTC ISO-8601 |
| atualizado_em | TEXT | NOT NULL | UTC ISO-8601 |

### projetos
| Coluna | Tipo | Restrições | Observação |
| --- | --- | --- | --- |
| id | INTEGER | PK, autoincremento | |
| parceiro_id | INTEGER | NOT NULL, FK → parceiros.id | |
| titulo | TEXT | NOT NULL | 3..120 caracteres |
| descricao | TEXT | NOT NULL | 10..2000 caracteres |
| horas_previstas_centesimos | INTEGER | NOT NULL, CHECK (entre 100 e 1000000) | |
| status | TEXT | NOT NULL, CHECK (status IN ('rascunho', 'ativo', 'encerrado')), DEFAULT 'rascunho' | |
| criado_em | TEXT | NOT NULL | UTC ISO-8601 |
| atualizado_em | TEXT | NOT NULL | UTC ISO-8601 |

### atividades
| Coluna | Tipo | Restrições | Observação |
| --- | --- | --- | --- |
| id | INTEGER | PK, autoincremento | |
| projeto_id | INTEGER | NOT NULL, FK → projetos.id | |
| titulo | TEXT | NOT NULL | 3..120 caracteres |
| inicio | TEXT | NOT NULL | UTC ISO-8601 |
| voluntario | TEXT | NOT NULL | Nome fictício, 3..100 caracteres |
| horas_previstas_centesimos | INTEGER | NOT NULL, CHECK (múltiplo de 25) | |
| horas_realizadas_centesimos | INTEGER | CHECK (múltiplo de 25) | Obrigatório ao concluir |
| status | TEXT | NOT NULL, CHECK (status IN ('planejada', 'concluida', 'cancelada')), DEFAULT 'planejada' | |
| criado_em | TEXT | NOT NULL | UTC ISO-8601 |
| atualizado_em | TEXT | NOT NULL | UTC ISO-8601 |

### idempotencia
| Coluna | Tipo | Restrições | Observação |
| --- | --- | --- | --- |
| rota | TEXT | PK (junto com chave) | Ex.: POST /projetos/7/atividades |
| chave | TEXT | PK (junto com rota) | Header Idempotency-Key, 8..100 caracteres |
| hash_payload | TEXT | NOT NULL | SHA-256 do JSON com chaves ordenadas |
| status_resposta | INTEGER | NOT NULL | Status da primeira resposta |
| corpo_resposta | TEXT | NOT NULL | Corpo da primeira resposta, em JSON |
| criado_em | TEXT | NOT NULL | UTC ISO-8601; guardado por pelo menos 24h |

### eventos
| Coluna | Tipo | Restrições | Observação |
| --- | --- | --- | --- |
| id | TEXT | PK | ID do evento, enviado em X-Event-ID |
| projeto_id | INTEGER | NOT NULL, FK → projetos.id | |
| tipo | TEXT | NOT NULL | 'projeto.publicado' |
| payload | TEXT | NOT NULL | Corpo do evento em JSON |
| ocorrido_em | TEXT | NOT NULL | UTC ISO-8601 |
| status | TEXT | NOT NULL, CHECK (status IN ('pendente', 'enviado', 'falhou')), DEFAULT 'pendente' | |
| tentativas | INTEGER | NOT NULL, DEFAULT 0 | Máximo 3 (TENTATIVAS_WEBHOOK) |
| ultimo_erro | TEXT | | Sanitizado, sem segredo nem assinatura |
| proxima_tentativa_em | TEXT | | UTC ISO-8601 |
| criado_em | TEXT | NOT NULL | UTC ISO-8601 |
| atualizado_em | TEXT | NOT NULL | UTC ISO-8601 |

### Relacionamentos
- um parceiro tem N projetos (projetos.parceiro_id → parceiros.id)
- um projeto tem N atividades (atividades.projeto_id → projetos.id)
- um projeto tem N eventos  (eventos.projeto_id → projetos.id)
- a tabela idempotencia não tem relacionamento: guarda respostas por rota e chave


## 4. Sequência técnica
| Ordem | Etapa | Issue | Por que nessa ordem |
| --- | --- | --- | --- |
| 1 | Especificação | #2 | Tudo depende dela |
| 2 | Base da API | #3 | Erros, paginação, banco e /saude são usados por todos os recursos |
| 3 | Container mínimo | #12 | Descobrir cedo se o build funciona |
| 4 | Parceiros + ViaCEP | #4 | Projetos precisam de parceiros |
| 5 | Projetos | #5 | Atividades precisam de projetos |
| 6 | Atividades + relatório | #6 | Completa as regras de projeto que dependem de atividades |
| 7 | Idempotência | #7 | Precisa das rotas de criação existindo |
| 8 | Webhook | #10 | Precisa de projetos ativos e da idempotência |
| 9 | Debugging | #11 | Independente; entra quando travar em outra parte |
| 10 | README, pesquisa e validação final | #12 | Documenta o que foi feito e confere tudo |