import { CACHE_LIMIT_BYTES } from '../config';
import { extractKeywords, scoreText } from '../lib/arabic-search';
import { matches } from '../lib/search-text';
import type { Decision } from '../lib/jurisprudence-types';
import { getDb, type Statement } from './db';
import { supabaseSelect } from './remote';

export interface CodeType { id: number; slug: string; name_ar: string; color: string; sort_order: number }
export interface Code {
  id: string; slug: string; title_ar: string; title_fr: string | null; type: string; status: string;
  official_number: string | null; keywords: string[]; promulgation_date: string | null; source_url: string | null;
  total_articles: number;
}
export interface Article {
  id: string; code_id: string; number: string; number_int: number | null; slug: string; status: string;
  content_ar: string | null; content_fr: string | null;
}
export interface CacheState { complete: number; pinned: number; bytes: number }

const toCode = (r: any): Code => ({ ...r, keywords: JSON.parse(r.keywords || '[]'), total_articles: r.article_count });
const ORDER = 'ORDER BY number_int IS NULL, number_int, number';

export async function getCodeTypes(): Promise<CodeType[]> {
  return (await getDb()).all<CodeType>('SELECT * FROM code_types ORDER BY sort_order');
}
export async function getCodes(): Promise<Code[]> {
  const rows = await (await getDb()).all<any>('SELECT * FROM codes ORDER BY article_count DESC, slug');
  return rows.map(toCode);
}
export async function getCode(slug: string): Promise<Code | null> {
  const [row] = await (await getDb()).all<any>('SELECT * FROM codes WHERE slug = ?', [slug]);
  return row ? toCode(row) : null;
}
export async function getArticles(codeId: string, page: number, perPage = 50): Promise<Article[]> {
  return (await getDb()).all<Article>(`SELECT * FROM articles WHERE code_id = ? ${ORDER} LIMIT ? OFFSET ?`,
    [codeId, perPage, (page - 1) * perPage]);
}
export async function findArticleByNumber(codeId: string, number: string): Promise<Article | null> {
  const [row] = await (await getDb()).all<Article>('SELECT * FROM articles WHERE code_id = ? AND number = ? LIMIT 1', [codeId, number]);
  return row ?? null;
}
export async function getArticle(codeId: string, key: string) {
  const db = await getDb();
  const [article] = await db.all<Article>(
    "SELECT * FROM articles WHERE code_id = ?1 AND (slug = ?2 OR 'المادة-' || number = ?2) LIMIT 1", [codeId, key]);
  if (!article) return null;
  const n = article.number_int ?? -1;
  const [prev] = await db.all<{ number: string }>(
    'SELECT number FROM articles WHERE code_id = ? AND (number_int < ? OR (number_int = ? AND number < ?)) ORDER BY number_int DESC, number DESC LIMIT 1',
    [codeId, n, n, article.number]);
  const [next] = await db.all<{ number: string }>(
    `SELECT number FROM articles WHERE code_id = ? AND (number_int > ? OR (number_int = ? AND number > ?)) ${ORDER} LIMIT 1`,
    [codeId, n, n, article.number]);
  return { article, prev: prev ?? null, next: next ?? null };
}

export async function getCacheState(codeId: string): Promise<CacheState> {
  const [row] = await (await getDb()).all<CacheState>('SELECT complete, pinned, bytes FROM code_cache WHERE code_id = ?', [codeId]);
  return row ?? { complete: 0, pinned: 0, bytes: 0 };
}

const touch = (codeId: string): Statement => ({
  sql: 'INSERT INTO code_cache (code_id, last_used) VALUES (?, ?) ON CONFLICT(code_id) DO UPDATE SET last_used = excluded.last_used',
  params: [codeId, Date.now()],
});

const COLS = 'id,code_id,number,number_int,slug,status,content_ar,content_fr,updated_at';
const upsertArticle = (a: any): Statement => ({
  sql: `INSERT OR REPLACE INTO articles (${COLS}) VALUES (?,?,?,?,?,?,?,?,?)`,
  params: COLS.split(',').map((c) => a[c] ?? null),
});

/** Télécharge tous les articles d'un code (pages de 1000) puis les stocke en une transaction. */
export async function downloadCode(codeId: string): Promise<void> {
  const rows: any[] = [];
  for (let offset = 0; ; offset += 1000) {
    const page = await supabaseSelect<any>(
      `articles?select=${COLS}&code_id=eq.${encodeURIComponent(codeId)}&order=id&limit=1000&offset=${offset}`);
    rows.push(...page);
    if (page.length < 1000) break;
  }
  if (!rows.length) throw new Error('لم يتم العثور على أي مادة');
  const bytes = rows.reduce((s, a) => s + 2 * ((a.content_ar?.length ?? 0) + (a.content_fr?.length ?? 0)), 0);
  await (await getDb()).batch([
    ...rows.map(upsertArticle),
    touch(codeId),
    { sql: 'UPDATE code_cache SET complete = 1, bytes = ? WHERE code_id = ?', params: [bytes, codeId] },
    { sql: 'UPDATE codes SET article_count = ? WHERE id = ?', params: [rows.length, codeId] },
  ]);
  await enforceLimit(codeId);
}

export async function markUsed(codeId: string) {
  await (await getDb()).batch([touch(codeId)]);
}

export async function setCodePinned(codeId: string, pinned: boolean) {
  const state = await getCacheState(codeId);
  if (pinned && !state.complete) await downloadCode(codeId);
  await (await getDb()).batch([touch(codeId), { sql: 'UPDATE code_cache SET pinned = ? WHERE code_id = ?', params: [pinned ? 1 : 0, codeId] }]);
}

const dropCode = (codeId: string): Statement[] => [
  { sql: 'UPDATE articles SET content_ar = NULL, content_fr = NULL WHERE code_id = ?', params: [codeId] },
  { sql: 'DELETE FROM code_cache WHERE code_id = ?', params: [codeId] },
];
export async function removeCode(codeId: string) {
  await (await getDb()).batch(dropCode(codeId));
}

/** Purge LRU du cache NON épinglé au-delà du plafond. */
async function enforceLimit(keep: string) {
  const db = await getDb();
  const rows = await db.all<{ code_id: string; bytes: number }>('SELECT code_id, bytes FROM code_cache WHERE pinned = 0 ORDER BY last_used DESC');
  let total = 0;
  const drop: Statement[] = [];
  for (const r of rows) {
    total += r.bytes;
    if (total > CACHE_LIMIT_BYTES && r.code_id !== keep) drop.push(...dropCode(r.code_id));
  }
  await db.batch(drop);
}

export async function getSaved() {
  const db = await getDb();
  const codes = await db.all<{ id: string; slug: string; title_ar: string; pinned: number; bytes: number }>(
    'SELECT c.id, c.slug, c.title_ar, k.pinned, k.bytes FROM code_cache k JOIN codes c ON c.id = k.code_id WHERE k.complete = 1 ORDER BY k.pinned DESC, k.last_used DESC');
  const decisions = await db.all<Decision & { pinned: number }>('SELECT * FROM jurisprudence WHERE pinned = 1 ORDER BY last_used DESC');
  const [cache] = await db.all<{ n: number; bytes: number }>(
    'SELECT COUNT(*) AS n, COALESCE(SUM(2 * LENGTH(subject)), 0) AS bytes FROM jurisprudence WHERE pinned = 0');
  return { codes, decisions, cachedDecisions: cache };
}

/** Recherche hors ligne : uniquement dans les articles déjà téléchargés. */
export async function searchCachedArticles(query: string, codeId = '', byNumber = false) {
  const rows = await (await getDb()).all<any>(
    `SELECT a.id, a.number, a.content_ar, c.slug, c.title_ar FROM articles a JOIN codes c ON c.id = a.code_id
     WHERE a.content_ar IS NOT NULL ${codeId ? 'AND a.code_id = ?' : ''} ORDER BY c.slug, a.number_int`, codeId ? [codeId] : []);
  return rows.filter((r) => (byNumber ? r.number === query || r.number.startsWith(`${query}-`) || r.number.startsWith(`${query}.`) : matches(r.content_ar, query))).slice(0, 50)
    .map((r) => ({ id: r.id, number: r.number, content_ar: r.content_ar, code: { slug: r.slug, title_ar: r.title_ar } }));
}

// ── Jurisprudence ──────────────────────────────────────────────────────────
const DEC = 'id,case_number,file_number,decision_date,case_type,subject,result,pdf_url';

export async function cacheDecisions(rows: Decision[]) {
  const now = Date.now();
  await (await getDb()).batch(rows.map((d: any) => ({
    sql: `INSERT INTO jurisprudence (${DEC},last_used) VALUES (?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET
      case_number=excluded.case_number, file_number=excluded.file_number, decision_date=excluded.decision_date,
      case_type=excluded.case_type, subject=excluded.subject, result=excluded.result, pdf_url=excluded.pdf_url, last_used=excluded.last_used`,
    params: [...DEC.split(',').map((c) => d[c] ?? null), now],
  })).concat([{
    sql: 'DELETE FROM jurisprudence WHERE pinned = 0 AND id NOT IN (SELECT id FROM jurisprudence WHERE pinned = 0 ORDER BY last_used DESC LIMIT 5000)',
    params: [],
  }]));
}

export async function getDecision(id: string) {
  const db = await getDb();
  let [row] = await db.all<Decision & { pinned: number }>('SELECT * FROM jurisprudence WHERE id = ?', [id]);
  if (!row) {
    const remote = await supabaseSelect<Decision>(`jurisprudence?select=${DEC}&id=eq.${encodeURIComponent(id)}`);
    if (!remote[0]) return null;
    await cacheDecisions(remote);
    row = { ...remote[0], pinned: 0 };
  }
  return row;
}

export async function setDecisionPinned(id: string, pinned: boolean) {
  await (await getDb()).batch([{ sql: 'UPDATE jurisprudence SET pinned = ?, last_used = ? WHERE id = ?', params: [pinned ? 1 : 0, Date.now(), id] }]);
}

export async function searchCachedDecisions(subject: string): Promise<Decision[]> {
  const rows = await (await getDb()).all<Decision>('SELECT * FROM jurisprudence ORDER BY decision_date DESC');
  const keywords = extractKeywords(subject);
  return keywords.length ? rows.filter((d) => scoreText(d.subject ?? '', keywords) >= 0.5) : rows;
}
