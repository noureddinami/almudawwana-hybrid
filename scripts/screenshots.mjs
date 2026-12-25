// Captures 1080×1920 pour le Play Store (Edge sans interface). Nécessite « npm run preview ».
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const EDGE = process.env.BROWSER_PATH ?? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const base = 'http://localhost:4173/#';
const shots = [
  ['01-accueil', '/'], ['02-codes', '/codes'], ['03-code', '/codes/dostor'],
  ['04-article', '/codes/dostor/' + encodeURIComponent('المادة-1')], ['05-jurisprudence', '/jurisprudence'], ['06-enregistres', '/saved'],
];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const proc = spawn(EDGE, ['--headless=new', '--remote-debugging-port=9333', `--user-data-dir=${mkdtempSync(join(tmpdir(), 'shots-'))}`, '--no-first-run', 'about:blank']);
let page;
for (let i = 0; i < 40 && !page; i++) {
  await sleep(500);
  page = await fetch('http://127.0.0.1:9333/json').then((r) => r.json()).then((l) => l.find((t) => t.type === 'page')).catch(() => null);
}
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0;
const waiting = new Map();
ws.onmessage = (e) => { const m = JSON.parse(e.data); waiting.get(m.id)?.(m.result); };
const send = (method, params = {}) => new Promise((r) => { waiting.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });

mkdirSync('store/screenshots', { recursive: true });
await send('Emulation.setDeviceMetricsOverride', { width: 360, height: 640, deviceScaleFactor: 3, mobile: true });
for (const [name, path] of shots) {
  if (name === '06-enregistres') {
    // Enregistre un code pour que l'écran ne soit pas vide
    await send('Page.navigate', { url: base + '/codes/dostor' });
    await sleep(6000);
    await send('Runtime.evaluate', { expression: `[...document.querySelectorAll('button')].find(b => b.textContent.includes('حفظ للقراءة'))?.click()` });
    await sleep(3000);
    await send('Runtime.evaluate', { expression: `location.hash = '#/saved'` });
  } else await send('Page.navigate', { url: base + path });
  if (name === '05-jurisprudence') {
    await sleep(6000);
    // Recherche d'exemple
    await send('Runtime.evaluate', { expression: `const i = document.querySelector('main input'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(i, 'عقد الكراء'); i.dispatchEvent(new Event('input', { bubbles: true }))` });
  }
  await sleep(name === '05-jurisprudence' ? 12000 : 7000);
  const { data } = await send('Page.captureScreenshot', { format: 'png' });
  writeFileSync(`store/screenshots/${name}.png`, Buffer.from(data, 'base64'));
  console.log(name);
}
ws.close();
proc.kill();
process.exit(0);
