/**
 * Synchro signée : manifest.json + signature Ed25519, puis paquets vérifiés par SHA-256.
 * Module pur (aucune dépendance Capacitor) pour être testé avec Node.
 */
import { verifyAsync } from '@noble/ed25519';
import type { Db, Statement, Value } from './db';

export interface Manifest { version: number; packages: { resource: string; file: string; sha256: string }[] }
export type Fetcher = (file: string) => Promise<Uint8Array>;

const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
const fromHex = (s: string) => Uint8Array.from(s.match(/../g)!, (x) => parseInt(x, 16));
const fromBase64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const text = (b: Uint8Array) => new TextDecoder().decode(b);
export const sha256 = async (b: Uint8Array) => hex(await crypto.subtle.digest('SHA-256', b as BufferSource));

const v = (row: any, cols: string[]): Value[] => cols.map((c) => row[c] ?? null);
const notIn = (table: string, ids: unknown[]): Statement => ({
  sql: `DELETE FROM ${table} WHERE id NOT IN (SELECT value FROM json_each(?))`, params: [JSON.stringify(ids)],
});

function statements(resource: string, rows: any[]): Statement[] {
  // Une liste vide signalerait une erreur de génération : on n'efface jamais tout.
  if (['code_types', 'codes', 'article_ids'].includes(resource) && !rows.length) throw new Error(`paquet vide : ${resource}`);
  switch (resource) {
    case 'code_types': {
      const c = ['id', 'slug', 'name_ar', 'color', 'sort_order'];
      return [...rows.map((r) => ({ sql: `INSERT OR REPLACE INTO code_types (${c}) VALUES (?,?,?,?,?)`, params: v(r, c) })), notIn('code_types', rows.map((r) => r.id))];
    }
    case 'codes': {
      const c = ['id', 'slug', 'title_ar', 'title_fr', 'type', 'status', 'official_number', 'keywords', 'promulgation_date', 'source_url'];
      return [...rows.map((r) => ({
        sql: `INSERT INTO codes (${c}) VALUES (?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET ${c.slice(1).map((k) => `${k}=excluded.${k}`)}`,
        params: v({ ...r, keywords: JSON.stringify(r.keywords ?? []) }, c),
      })), notIn('codes', rows.map((r) => r.id))];
    }
    case 'articles':
      // Le texte n'est écrit que si l'article (ou tout son code) est déjà en cache.
      return rows.map((r) => ({
        sql: `INSERT INTO articles (id,code_id,number,number_int,slug,status,updated_at,content_ar,content_fr)
          VALUES (?1,?2,?3,?4,?5,?6,?7,
            CASE WHEN EXISTS (SELECT 1 FROM code_cache WHERE code_id=?2 AND complete=1) THEN ?8 END,
            CASE WHEN EXISTS (SELECT 1 FROM code_cache WHERE code_id=?2 AND complete=1) THEN ?9 END)
          ON CONFLICT(id) DO UPDATE SET code_id=?2, number=?3, number_int=?4, slug=?5, status=?6, updated_at=?7,
            content_ar = CASE WHEN content_ar IS NOT NULL THEN ?8 END,
            content_fr = CASE WHEN content_ar IS NOT NULL THEN ?9 END`,
        params: v(r, ['id', 'code_id', 'number', 'number_int', 'slug', 'status', 'updated_at', 'content_ar', 'content_fr']),
      }));
    case 'article_ids':
      return [notIn('articles', rows)];
    case 'jurisprudence':
      return rows.map((r) => ({
        sql: 'UPDATE jurisprudence SET case_number=?, file_number=?, decision_date=?, case_type=?, subject=?, result=?, pdf_url=? WHERE id=?',
        params: v(r, ['case_number', 'file_number', 'decision_date', 'case_type', 'subject', 'result', 'pdf_url', 'id']),
      }));
    default:
      return [];
  }
}

const meta = (key: string, value: string): Statement => ({ sql: 'INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)', params: [key, value] });

/** Lève une erreur sans rien modifier si la signature, un hash ou le réseau fait défaut. */
export async function applySync(db: Db, fetchFile: Fetcher, publicKeyHex: string): Promise<'applied' | 'current'> {
  const manifestBytes = await fetchFile('manifest.json');
  const signature = fromBase64(text(await fetchFile('manifest.json.sig')).trim());
  if (!(await verifyAsync(signature, manifestBytes, fromHex(publicKeyHex)))) throw new Error('signature invalide');
  const manifest: Manifest = JSON.parse(text(manifestBytes));

  const known = new Map((await db.all<{ key: string; value: string }>('SELECT key, value FROM meta')).map((r) => [r.key, r.value]));
  // Refus des manifestes plus anciens (rejeu)
  if (manifest.version <= Number(known.get('sync_version') ?? 0)) return 'current';

  const all: Statement[] = [];
  for (const p of manifest.packages) {
    if (known.get(`pkg_${p.resource}`) === p.sha256) continue;
    const bytes = await fetchFile(p.file);
    if ((await sha256(bytes)) !== p.sha256) throw new Error(`hash incorrect : ${p.file}`);
    all.push(...statements(p.resource, JSON.parse(text(bytes))), meta(`pkg_${p.resource}`, p.sha256));
  }
  all.push(
    { sql: 'UPDATE codes SET article_count = (SELECT COUNT(*) FROM articles WHERE articles.code_id = codes.id)' },
    meta('sync_version', String(manifest.version)),
  );
  await db.batch(all);
  return 'applied';
}
