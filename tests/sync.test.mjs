import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash, generateKeyPairSync, sign } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { applySync } from '../src/data/sync-core.ts';

const schema = readFileSync(new URL('../src/data/schema.ts', import.meta.url), 'utf8').match(/`([\s\S]*)`/)[1];
const keys = generateKeyPairSync('ed25519');
const publicHex = keys.publicKey.export({ type: 'spki', format: 'der' }).subarray(-32).toString('hex');

function makeDb() {
  const raw = new DatabaseSync(':memory:');
  raw.exec(schema);
  raw.exec("INSERT INTO codes (id, slug, title_ar) VALUES ('c1','s','ancien'); INSERT INTO articles (id, code_id, number) VALUES ('a1','c1','1')");
  return {
    all: async (sql, p = []) => raw.prepare(sql).all(...p),
    batch: async (list) => {
      raw.exec('BEGIN');
      try {
        for (const s of list) raw.prepare(s.sql).run(...(s.params ?? []));
        raw.exec('COMMIT');
      } catch (e) {
        raw.exec('ROLLBACK');
        throw e;
      }
    },
  };
}

function publish({ version = 10, title = 'nouveau', signer = keys.privateKey, tamper = false, offline = null } = {}) {
  const data = {
    codes: [{ id: 'c1', slug: 's', title_ar: title, keywords: [] }],
    articles: [{ id: 'a2', code_id: 'c1', number: '2', content_ar: 'texte' }],
    article_ids: ['a1', 'a2'],
  };
  const files = {};
  const packages = Object.entries(data).map(([resource, rows]) => {
    const body = Buffer.from(JSON.stringify(rows));
    files[`${resource}.json`] = body;
    return { resource, file: `${resource}.json`, sha256: createHash('sha256').update(body).digest('hex') };
  });
  files['manifest.json'] = Buffer.from(JSON.stringify({ version, packages }));
  files['manifest.json.sig'] = Buffer.from(sign(null, files['manifest.json'], signer).toString('base64'));
  if (tamper) files['article_ids.json'] = Buffer.from('["a2"]');
  return async (file) => {
    if (file === offline) throw new Error('réseau coupé');
    return new Uint8Array(files[file]);
  };
}

const snapshot = async (db) => JSON.stringify([await db.all('SELECT * FROM codes'), await db.all('SELECT * FROM articles ORDER BY id'), await db.all('SELECT * FROM meta')]);

test('un paquet valide est appliqué, sans stocker le texte non consulté', async () => {
  const db = makeDb();
  assert.equal(await applySync(db, publish(), publicHex), 'applied');
  assert.equal((await db.all('SELECT title_ar, article_count FROM codes'))[0].title_ar, 'nouveau');
  assert.equal((await db.all("SELECT content_ar FROM articles WHERE id='a2'"))[0].content_ar, null);
});

for (const [name, options, error] of [
  ['signature falsifiée', { signer: generateKeyPairSync('ed25519').privateKey }, /signature/],
  ['hash incorrect', { tamper: true }, /hash/],
  ['réseau coupé en cours de route', { offline: 'article_ids.json' }, /réseau/],
]) {
  test(`${name} : rejet sans perte de données`, async () => {
    const db = makeDb();
    const before = await snapshot(db);
    await assert.rejects(applySync(db, publish(options), publicHex), error);
    assert.equal(await snapshot(db), before);
  });
}

test('un manifeste plus ancien est ignoré', async () => {
  const db = makeDb();
  await applySync(db, publish({ version: 20 }), publicHex);
  assert.equal(await applySync(db, publish({ version: 19, title: 'rejeu' }), publicHex), 'current');
});
