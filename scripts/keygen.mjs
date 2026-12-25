// Génère la paire Ed25519 de la synchro. La clé privée reste HORS du dépôt.
import { generateKeyPairSync } from 'node:crypto';
import { existsSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { createPublicKey } from 'node:crypto';
import { homedir } from 'node:os';
import { join } from 'node:path';

const dir = join(homedir(), 'modawana-keys');
const file = join(dir, 'sync-signing.pem');
mkdirSync(dir, { recursive: true });
if (!existsSync(file)) {
  const { privateKey } = generateKeyPairSync('ed25519');
  writeFileSync(file, privateKey.export({ type: 'pkcs8', format: 'pem' }), { mode: 0o600 });
}
const spki = createPublicKey(readFileSync(file)).export({ type: 'spki', format: 'der' });
writeFileSync('src/data/public-key.ts', `export const SYNC_PUBLIC_KEY_HEX = '${spki.subarray(-32).toString('hex')}';\n`);
console.log('clé privée :', file);
