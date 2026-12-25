// Produit manifest.json + manifest.json.sig + paquets dans sync-out/.
// Deltas cumulatifs depuis la base embarquée (sync-baseline.json) : réappliquables sans risque.
import { createHash, createPrivateKey, sign } from 'node:crypto';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { all, codesWithKeywords } from './lib.mjs';

const pem = process.env.SYNC_SIGNING_KEY ?? (process.env.SYNC_SIGNING_KEY_FILE && readFileSync(process.env.SYNC_SIGNING_KEY_FILE, 'utf8'));
if (!pem) throw new Error('SYNC_SIGNING_KEY ou SYNC_SIGNING_KEY_FILE requis');
const baseline = JSON.parse(readFileSync(new URL('./sync-baseline.json', import.meta.url)));
const OUT = 'sync-out';

const articleIds = [];
for (let page = 1; ; page++) {
  const res = await (await fetch(`${process.env.API_URL ?? 'https://modawana.app'}/api/v1/sync/articles?mode=ids&per_page=1000&page=${page}`)).json();
  articleIds.push(...res.data);
  if (page >= res.last_page) break;
}
const data = {
  code_types: await all('code_types'),
  codes: await codesWithKeywords(),
  articles: await all('articles', baseline.articles),
  article_ids: articleIds,
  jurisprudence: await all('jurisprudence', baseline.jurisprudence),
};
if (!data.codes.length || !articleIds.length) throw new Error('données vides : publication annulée');

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT);
const version = Date.now();
const packages = Object.entries(data).map(([resource, rows]) => {
  const body = JSON.stringify(rows);
  const sha256 = createHash('sha256').update(body).digest('hex');
  const file = `delta-${resource}-${sha256.slice(0, 12)}.json`;
  writeFileSync(`${OUT}/${file}`, body);
  return { resource, file, sha256 };
});
const manifest = Buffer.from(JSON.stringify({ version, generated_at: new Date(version).toISOString(), packages }));
writeFileSync(`${OUT}/manifest.json`, manifest);
writeFileSync(`${OUT}/manifest.json.sig`, sign(null, manifest, createPrivateKey(pem)).toString('base64'));
console.log(Object.fromEntries(Object.entries(data).map(([k, r]) => [k, r.length])));
