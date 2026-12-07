CREATE TABLE IF NOT EXISTS parceiros (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  nome          TEXT    NOT NULL,
  email         TEXT    NOT NULL UNIQUE,
  cep           TEXT    NOT NULL CHECK (length(cep) = 8),
  logradouro    TEXT    NOT NULL,
  bairro        TEXT    NOT NULL,
  cidade        TEXT    NOT NULL,
  uf            TEXT    NOT NULL,
  complemento   TEXT,
  ativo         INTEGER NOT NULL DEFAULT 1 CHECK (ativo IN (0, 1)),
  criado_em     TEXT    NOT NULL,
  atualizado_em TEXT    NOT NULL
);

CREATE TABLE IF NOT EXISTS projetos (
  id                         INTEGER PRIMARY KEY AUTOINCREMENT,
  parceiro_id                INTEGER NOT NULL REFERENCES parceiros(id),
  titulo                     TEXT    NOT NULL,
  descricao                  TEXT    NOT NULL,
  horas_previstas_centesimos INTEGER NOT NULL
    CHECK (horas_previstas_centesimos BETWEEN 100 AND 1000000),
  status                     TEXT    NOT NULL DEFAULT 'rascunho'
    CHECK (status IN ('rascunho', 'ativo', 'encerrado')),
  criado_em                  TEXT    NOT NULL,
  atualizado_em              TEXT    NOT NULL
);

CREATE TABLE IF NOT EXISTS atividades (
  id                          INTEGER PRIMARY KEY AUTOINCREMENT,
  projeto_id                  INTEGER NOT NULL REFERENCES projetos(id),
  titulo                      TEXT    NOT NULL,
  inicio                      TEXT    NOT NULL,
  voluntario                  TEXT    NOT NULL,
  horas_previstas_centesimos  INTEGER NOT NULL
    CHECK (horas_previstas_centesimos >= 25 AND horas_previstas_centesimos % 25 = 0),
  horas_realizadas_centesimos INTEGER
    CHECK (horas_realizadas_centesimos >= 25 AND horas_realizadas_centesimos % 25 = 0),
  status                      TEXT    NOT NULL DEFAULT 'planejada'
    CHECK (status IN ('planejada', 'concluida', 'cancelada')),
  criado_em                   TEXT    NOT NULL,
  atualizado_em               TEXT    NOT NULL
);

CREATE TABLE IF NOT EXISTS idempotencia (
  rota            TEXT    NOT NULL,
  chave           TEXT    NOT NULL,
  hash_payload    TEXT    NOT NULL,
  status_resposta INTEGER NOT NULL,
  corpo_resposta  TEXT    NOT NULL,
  criado_em       TEXT    NOT NULL,
  PRIMARY KEY (rota, chave)
);

CREATE TABLE IF NOT EXISTS eventos (
  id                   TEXT    PRIMARY KEY,
  projeto_id           INTEGER NOT NULL REFERENCES projetos(id),
  tipo                 TEXT    NOT NULL,
  payload              TEXT    NOT NULL,
  ocorrido_em          TEXT    NOT NULL,
  status               TEXT    NOT NULL DEFAULT 'pendente'
    CHECK (status IN ('pendente', 'enviado', 'falhou')),
  tentativas           INTEGER NOT NULL DEFAULT 0,
  ultimo_erro          TEXT,
  proxima_tentativa_em TEXT,
  criado_em            TEXT    NOT NULL,
  atualizado_em        TEXT    NOT NULL
);