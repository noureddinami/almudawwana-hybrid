export const SCHEMA = `
CREATE TABLE IF NOT EXISTS code_types (id INTEGER PRIMARY KEY, slug TEXT, name_ar TEXT, color TEXT, sort_order INTEGER);
CREATE TABLE IF NOT EXISTS codes (id TEXT PRIMARY KEY, slug TEXT, title_ar TEXT, title_fr TEXT, type TEXT, status TEXT,
  official_number TEXT, keywords TEXT, promulgation_date TEXT, source_url TEXT, article_count INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS articles (id TEXT PRIMARY KEY, code_id TEXT, number TEXT, number_int INTEGER, slug TEXT, status TEXT,
  content_ar TEXT, content_fr TEXT, updated_at TEXT);
CREATE INDEX IF NOT EXISTS articles_code ON articles (code_id, number_int, number);
CREATE TABLE IF NOT EXISTS code_cache (code_id TEXT PRIMARY KEY, complete INTEGER DEFAULT 0, pinned INTEGER DEFAULT 0,
  last_used INTEGER, bytes INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS jurisprudence (id TEXT PRIMARY KEY, case_number TEXT, file_number TEXT, decision_date TEXT,
  case_type TEXT, subject TEXT, result TEXT, pdf_url TEXT, pinned INTEGER DEFAULT 0, last_used INTEGER);
CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT);
`;
