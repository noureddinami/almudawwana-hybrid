// Construit seed.db : types, codes et liste des articles SANS leur texte.
import { DatabaseSync } from 'node:sqlite';
import { rmSync, writeFileSync, mkdirSync, statSync, readFileSync } from 'node:fs';
import { all, codesWithKeywords, json, newest, API } from './lib.mjs';

const FILE = 'public/assets/databases/modawanaSQLite.db';
const schema = readFileSync('src/data/schema.ts', 'utf8').match(/`([\s\S]*)`/)[1];
const types = await all('code_types');
const codes = await codesWithKeywords();
const articles = await all('articles');
const { tables } = await json(`${API}/api/v1/sync/manifest`);
if (articles.length < tables.articles.count) throw new Error('liste d’articles incomplète');

mkdirSync('public/assets/databases', { recursive: true });
rmSync(FILE, { force: true });
const db = new DatabaseSync(FILE);
db.exec(schema);
db.exec('BEGIN');
const insert = (table, cols, rows) => {
  const stmt = db.prepare(`INSERT INTO ${table} (${cols}) VALUES (${cols.map(() => '?')})`);
  for (const r of rows) stmt.run(...cols.map((c) => r[c] ?? null));
};
insert('code_types', ['id', 'slug', 'name_ar', 'color', 'sort_order'], types);
insert('codes', ['id', 'slug', 'title_ar', 'title_fr', 'type', 'status', 'official_number', 'keywords', 'promulgation_date', 'source_url'],
  codes.map((c) => ({ ...c, keywords: JSON.stringify(c.keywords) })));
insert('articles', ['id', 'code_id', 'number', 'number_int', 'slug', 'status', 'updated_at'], articles);
db.exec('UPDATE codes SET article_count = (SELECT COUNT(*) FROM articles WHERE articles.code_id = codes.id)');
db.exec('COMMIT');
db.exec('PRAGMA user_version = 1; VACUUM');
db.close();
writeFileSync('public/assets/databases/databases.json', JSON.stringify({ databaseList: ['modawanaSQLite.db'] }));
writeFileSync('scripts/sync-baseline.json', JSON.stringify({ articles: newest(articles), jurisprudence: tables.jurisprudence.max_updated_at }, null, 2) + '\n');
console.log(`${types.length} types, ${codes.length} codes, ${articles.length} articles, ${(statSync(FILE).size / 1e6).toFixed(1)} Mo`);
