-- ReadMor Postgres / Supabase schema
-- Run this in your Supabase SQL Editor or Postgres database.

create extension if not exists "pgcrypto";

create table if not exists public.words (
  id uuid primary key default gen_random_uuid(),
  term text not null,
  normalized_term text not null,
  language_code text not null default 'en',
  script_text text not null default '',
  transliteration text not null default '',
  short_meaning text not null default '',
  detailed_explanation text not null default '',
  examples_json jsonb not null default '[]'::jsonb,
  audio_url text,
  source text not null default 'sarvam-ai' check (source in ('community', 'sarvam-ai')),
  lookup_count integer not null default 1,
  created_at timestamptz not null default now()
);

create index if not exists idx_words_normalized_term
  on public.words (normalized_term);

create index if not exists idx_words_language_normalized
  on public.words (language_code, normalized_term);

create index if not exists idx_words_created_at_desc
  on public.words (created_at desc);

-- Optional RPC helper for atomic cache-hit increments in Supabase
create or replace function public.increment_word_lookup(word_id uuid)
returns void
language sql
as $$
  update public.words
  set lookup_count = lookup_count + 1
  where id = word_id;
$$;

CREATE TABLE IF NOT EXISTS public.contributions (
  id TEXT PRIMARY KEY,
  topic TEXT NOT NULL,
  kind TEXT NOT NULL,
  author TEXT NOT NULL,
  content TEXT NOT NULL,
  parent TEXT NOT NULL,
  created TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS contributions_topic ON public.contributions(topic,created);
-- ReadMor accesses both tables through the Next.js server.
ALTER TABLE public.words ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contributions ENABLE ROW LEVEL SECURITY;

-- Plain Postgres installations may not have Supabase roles.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN
    GRANT SELECT, INSERT, UPDATE, DELETE ON public.words, public.contributions TO service_role;
    GRANT EXECUTE ON FUNCTION public.increment_word_lookup(uuid) TO service_role;
  END IF;
END $$;
