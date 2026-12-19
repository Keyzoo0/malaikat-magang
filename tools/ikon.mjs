// Mencetak ikon aplikasi (wajah Zainul si malaikat) dan gambar pratinjau tautan dari permainan yang sedang jalan di port 8091.
// Author : Zainul - Engineer PT. Elmecon Multikencana
import fs from 'node:fs';
import { buka } from './browser.mjs';
import { DEFS, P, INK } from '../art/kit.mjs';
import { people } from '../art/people.mjs';
const b = await buka(['--use-angle=d3d11', '--mute-audio']); const p = await b.newPage();
// [gambar, x, y, cermin] dalam piksel gambar, y ke atas, sama dengan rakitan di src/puppets.ts
const LAPIS = [['z_sayap', -14, 26, 1], ['z_sayap', 14, 26, 0], ['z_badan', 0, 0, 0], ['z_lengan', -44, 42, 0], ['z_lengan', 44, 42, 0], ['z_senang', 0, 50, 0], ['z_halo', 0, 162, 0]];
async function cetak(ukuran, skala, berkas) {
  const s = (ukuran / 512) * skala, cx = ukuran / 2, cy = ukuran * 0.5 + 92 * s;
  const bagian = LAPIS.map(([k, x, y, m]) => { const o = people[k], d = 10, W = (o.w + d * 2) * s, H = (o.h + d * 2) * s; return { m, b: 7 * s, w: Math.ceil(W), h: Math.ceil(H), px: (o.px + d) * s, py: (o.py + d) * s, x: cx + x * s, y: cy - y * s, svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.ceil(W)}" height="${Math.ceil(H)}" viewBox="${-d} ${-d} ${Math.ceil(W) / s} ${Math.ceil(H) / s}">${DEFS}${o.body}</svg>` }; });
  const url = await p.evaluate(async (bagian, U, W) => {
    const cv = new OffscreenCanvas(U, U), c = cv.getContext('2d'); c.fillStyle = W.kuning; c.fillRect(0, 0, U, U); c.fillStyle = '#FFB81E';
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 + 0.13; c.beginPath(); c.moveTo(U / 2, U * 0.56); c.arc(U / 2, U * 0.56, U, a, a + Math.PI / 12); c.fill(); }
    c.fillStyle = W.merah; const g = U / 21; for (let j = 0; j < 46; j++) for (let i = 0; i < 24; i++) { const x = i * g + (j % 2 ? g / 2 : 0), y = j * g * 0.5, r = Math.max(0, y / U - 0.5) * g * 1.15; if (r > 0.4) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } }
    for (const q of bagian) {
      const im = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(q.svg); });
      const t = new OffscreenCanvas(q.w + q.b * 2, q.h + q.b * 2), d = t.getContext('2d'); for (let a = 0; a < 48; a++) d.drawImage(im, q.b + Math.cos(a / 48 * 6.2832) * q.b, q.b + Math.sin(a / 48 * 6.2832) * q.b);
      const warna = (w) => { d.globalCompositeOperation = 'source-in'; d.fillStyle = w; d.fillRect(0, 0, t.width, t.height); };
      c.save(); c.translate(q.x, q.y); if (q.m) c.scale(-1, 1); warna('#B98A52'); c.drawImage(t, -q.px - q.b + q.b * 0.35, -q.py - q.b + q.b * 0.6); warna('#FFFDF6'); c.drawImage(t, -q.px - q.b, -q.py - q.b); c.drawImage(im, -q.px, -q.py); c.restore();
    }
    const blob = await cv.convertToBlob({ type: 'image/png' }); return new Promise((r) => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(blob); });
  }, bagian, ukuran, { kuning: P.yellow, merah: P.magenta, tinta: INK });
  fs.writeFileSync(`public/${berkas}`, Buffer.from(url.split(',')[1], 'base64')); console.log(berkas, Math.round(fs.statSync(`public/${berkas}`).size / 1024), 'KB');
}
await cetak(192, 1.62, 'icon-192.png'); await cetak(512, 1.62, 'icon-512.png'); await cetak(512, 1.22, 'icon-maskable-512.png');
fs.writeFileSync('public/manifest.webmanifest', JSON.stringify({ name: 'Malaikat Magang', short_name: 'Malaikat', description: 'Antar Suci ke wawancara kerja bermodal napas sendiri.', lang: 'id', start_url: './', scope: './', display: 'fullscreen', display_override: ['fullscreen', 'standalone'], background_color: '#ffd21e', theme_color: '#221a4a', categories: ['games'], icons: [{ src: './icon-192.png', sizes: '192x192', type: 'image/png' }, { src: './icon-512.png', sizes: '512x512', type: 'image/png' }, { src: './icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] }, null, 2) + '\n');
await p.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 }); await p.goto('http://localhost:8091/', { waitUntil: 'load' }); await p.waitForFunction(() => document.body.classList.contains('siap') && window.__uji);
await p.evaluate(() => { document.getElementById('lembar').style.display = 'none'; __uji.manual(true); for (let i = 0; i < 260; i++) __uji.langkah(1 / 60); }); await new Promise((r) => setTimeout(r, 600));
await p.evaluate(() => { __uji.P.cam.setViewOffset(1200, 630, 20, 62, 914, 480); __uji.langkah(1 / 60); }); await p.screenshot({ path: 'public/og.jpg', type: 'jpeg', quality: 86 }); await b.close();
