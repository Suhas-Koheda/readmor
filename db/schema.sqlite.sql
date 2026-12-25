-- ReadMor SQLite / Turso (libSQL) schema

CREATE TABLE IF NOT EXISTS words (
  id TEXT PRIMARY KEY,
  term TEXT NOT NULL,
  normalized_term TEXT NOT NULL,
  language_code TEXT NOT NULL DEFAULT 'en',
  script_text TEXT NOT NULL DEFAULT '',
  transliteration TEXT NOT NULL DEFAULT '',
  short_meaning TEXT NOT NULL DEFAULT '',
  detailed_explanation TEXT NOT NULL DEFAULT '',
  examples_json TEXT NOT NULL DEFAULT '[]',
  audio_url TEXT,
  source TEXT NOT NULL DEFAULT 'sarvam-ai' CHECK (source IN ('community', 'sarvam-ai')),
  lookup_count INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_words_normalized_term
  ON words (normalized_term);

CREATE INDEX IF NOT EXISTS idx_words_language_normalized
  ON words (language_code, normalized_term);

CREATE INDEX IF NOT EXISTS idx_words_created_at_desc
  ON words (created_at DESC);

CREATE TABLE IF NOT EXISTS contributions (
  id TEXT PRIMARY KEY,
  topic TEXT NOT NULL,
  kind TEXT NOT NULL,
  author TEXT NOT NULL,
  content TEXT NOT NULL,
  parent TEXT NOT NULL,
  created TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS contributions_topic ON contributions(topic,created);
