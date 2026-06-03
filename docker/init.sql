-- Anki Coach — sessões do modo iterativo (PostgreSQL via Docker)

CREATE TYPE status_sessao AS ENUM ('em_andamento', 'concluida', 'expirada');

CREATE TABLE IF NOT EXISTS sessoes_iterativas (
  id_sessao UUID PRIMARY KEY,
  transcricao TEXT NOT NULL DEFAULT '',
  historico JSONB NOT NULL DEFAULT '[]'::jsonb,
  status status_sessao NOT NULL DEFAULT 'em_andamento',
  criada_em TIMESTAMPTZ NOT NULL DEFAULT now(),
  ultima_interacao TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_sessoes_iterativas_status ON sessoes_iterativas (status);
CREATE INDEX IF NOT EXISTS idx_sessoes_iterativas_ultima_interacao ON sessoes_iterativas (ultima_interacao);
