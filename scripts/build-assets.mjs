// Icônes Android, écrans de lancement et visuels Play Store, à partir de public/logo.svg.
import sharp from 'sharp';
import { readFileSync, readdirSync } from 'node:fs';

const svg = readFileSync('public/logo.svg');
const res = 'android/app/src/main/res';
const logo = (size) => sharp(svg, { density: 600 }).resize(size, size, { fit: 'contain', background: '#0000' }).png().toBuffer();
const canvas = async (w, h, size, bg, out, round = false) => {
  let img = sharp({ create: { width: w, height: h, channels: 4, background: bg } }).composite([{ input: await logo(size), gravity: 'center' }]);
  if (round) img = sharp(await img.png().toBuffer()).composite([{ input: Buffer.from(`<svg width="${w}" height="${h}"><circle cx="${w / 2}" cy="${h / 2}" r="${w / 2}"/></svg>`), blend: 'dest-in' }]);
  await img.png().toFile(out);
};

for (const [d, s] of Object.entries({ mdpi: 48, hdpi: 72, xhdpi: 96, xxhdpi: 144, xxxhdpi: 192 })) {
  const dir = `${res}/mipmap-${d}`;
  await canvas(s, s, Math.round(s * 0.8), '#fff', `${dir}/ic_launcher.png`);
  await canvas(s, s, Math.round(s * 0.7), '#fff', `${dir}/ic_launcher_round.png`, true);
  await canvas(s * 2.25, s * 2.25, Math.round(s * 1.25), '#0000', `${dir}/ic_launcher_foreground.png`);
}
for (const dir of readdirSync(res).filter((d) => d.startsWith('drawable'))) {
  let meta;
  try { meta = await sharp(`${res}/${dir}/splash.png`).metadata(); } catch { continue; }
  await canvas(meta.width, meta.height, Math.round(Math.min(meta.width, meta.height) * 0.35), '#ffffff', `${res}/${dir}/splash.png`);
}
await canvas(512, 512, 400, '#ffffff', 'store/icon-512.png');

const banner = `<svg width="1024" height="500" xmlns="http://www.w3.org/2000/svg">
  <rect width="1024" height="500" fill="#2152cc"/><circle cx="210" cy="250" r="140" fill="#fff"/>
  <g font-family="Segoe UI, Arial" fill="#fff" text-anchor="middle" direction="rtl">
    <text x="680" y="230" font-size="100" font-weight="700">المدوّنة</text>
    <text x="680" y="310" font-size="36">الموسوعة القانونية المغربية</text>
  </g></svg>`;
await sharp(Buffer.from(banner)).composite([{ input: await logo(190), left: 115, top: 155 }]).flatten({ background: '#2152cc' }).png().toFile('store/feature-graphic-1024x500.png');
console.log('ok');
