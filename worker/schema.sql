-- =============================================================================
-- ByteCraft Solutions — Schema SQL para Cloudflare D1
-- Atividade Extensionista III (Análise) — Bacharelado em Sistemas de Informação
-- =============================================================================

PRAGMA foreign_keys = ON;

-- Tabela consolidada de sessões de jogadores
CREATE TABLE IF NOT EXISTS sessions (
  session_id TEXT PRIMARY KEY,
  fase TEXT NOT NULL DEFAULT 'fase_1_petshop',
  app_version TEXT DEFAULT '1.0.0',
  started_at TEXT NOT NULL,
  last_seen_at TEXT NOT NULL,
  completed INTEGER NOT NULL DEFAULT 0,
  completed_at TEXT,
  total_duration_ms INTEGER NOT NULL DEFAULT 0,
  hints_opened INTEGER NOT NULL DEFAULT 0,
  total_errors INTEGER NOT NULL DEFAULT 0,
  total_successes INTEGER NOT NULL DEFAULT 0,
  used_high_contrast INTEGER NOT NULL DEFAULT 0,
  used_large_font INTEGER NOT NULL DEFAULT 0,
  is_test INTEGER NOT NULL DEFAULT 0,
  user_agent TEXT,
  origin TEXT
);

-- Tabela detalhada de eventos pedagógicos e de telemetria
CREATE TABLE IF NOT EXISTS events (
  event_id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL,
  timestamp TEXT NOT NULL,
  fase TEXT NOT NULL DEFAULT 'fase_1_petshop',
  etapa TEXT NOT NULL,
  tipo_evento TEXT NOT NULL,
  sucesso INTEGER,
  tentativa_num INTEGER,
  categoria_erro TEXT,
  descricao_erro TEXT,
  dica_nivel INTEGER,
  stage_duration_ms INTEGER,
  session_duration_ms INTEGER,
  validation_ms REAL,
  accessibility_high_contrast INTEGER,
  accessibility_large_font INTEGER,
  is_test INTEGER NOT NULL DEFAULT 0,
  metadata_json TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  FOREIGN KEY (session_id) REFERENCES sessions(session_id) ON DELETE CASCADE
);

-- Índices para consultas rápidas no Painel Admin e exportações
CREATE INDEX IF NOT EXISTS idx_events_session_id ON events(session_id);
CREATE INDEX IF NOT EXISTS idx_events_timestamp ON events(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_events_etapa ON events(etapa);
CREATE INDEX IF NOT EXISTS idx_events_tipo_evento ON events(tipo_evento);
CREATE INDEX IF NOT EXISTS idx_events_categoria_erro ON events(categoria_erro);
CREATE INDEX IF NOT EXISTS idx_sessions_started_at ON sessions(started_at DESC);
CREATE INDEX IF NOT EXISTS idx_sessions_is_test ON sessions(is_test);
