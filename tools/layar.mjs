// Membuka semua layar di beberapa ukuran, memotretnya, dan mencari teks terpotong, tombol kekecilan, atau isi yang keluar layar.
// Pakai: node tools/layar.mjs <folder hasil> <lebar>x<tinggi> [alamat]
// Author : Zainul - Engineer PT. Elmecon Multikencana
import fs from 'node:fs';
import { buka } from './browser.mjs';
const [, , out, ukuran = '360x780', url = 'http://localhost:8091/'] = process.argv; const [W, H] = ukuran.split('x').map(Number);
fs.mkdirSync(out, { recursive: true });
const b = await buka(['--use-angle=d3d11', '--mute-audio']); const p = await b.newPage(); const galat = [];
p.on('pageerror', (e) => galat.push(String(e))); p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warn') galat.push(m.text()); });
await p.setViewport({ width: W, height: H, deviceScaleFactor: 1.5, isMobile: W < 1000, hasTouch: W < 1000 });
await p.goto(url, { waitUntil: 'load' }); await p.waitForFunction(() => document.body.classList.contains('siap') && window.__uji, { timeout: 20000 });
await p.evaluate(() => __uji.manual(true));
const maju = (n) => p.evaluate((n) => { for (let i = 0; i < n; i++) __uji.langkah(1 / 60); }, n);
let masalah = 0;
async function cek(nama) {
  await maju(90); await new Promise((r) => setTimeout(r, 1300)); await maju(2);
  const m = await p.evaluate(() => {
    const W = innerWidth, H = innerHeight, r = [], gulir = document.getElementById('lembar');
    for (const e of document.querySelectorAll('#lembar *, #hud *, #tips.ada')) {
      const c = e.getBoundingClientRect(), s = getComputedStyle(e); if (!c.width || s.visibility === 'hidden') continue;
      const teks = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
      if (teks && (e.scrollWidth > e.clientWidth + 2) && s.display !== 'inline') r.push(`teks melebar: "${e.textContent.trim().slice(0, 30)}" ${e.scrollWidth}>${e.clientWidth}`);
      if (c.left < -14 || c.right > W + 14) r.push(`keluar samping: ${e.className || e.tagName} ${c.left.toFixed(0)}..${c.right.toFixed(0)}`);
      if ((c.top < -14 || c.bottom > H + 14) && gulir.scrollHeight <= gulir.clientHeight + 2) r.push(`keluar atas/bawah: ${e.className || e.tagName} ${c.top.toFixed(0)}..${c.bottom.toFixed(0)}`);
      if (e.tagName === 'BUTTON' && (c.height < 35 || c.width < 35)) r.push(`tombol kecil: "${e.textContent.trim().slice(0, 20)}" ${c.width.toFixed(0)}x${c.height.toFixed(0)}`);
    }
    return { r: [...new Set(r)].slice(0, 6), gulir: gulir.scrollHeight > gulir.clientHeight + 2 };
  });
  masalah += m.r.length; console.log(`${ukuran} ${nama}: ${m.r.length ? m.r.join(' | ') : 'rapi'}${m.gulir ? ' (bisa digulir)' : ''}`);
  await p.screenshot({ path: `${out}/${ukuran}-${nama}.jpg`, type: 'jpeg', quality: 82 });
}
const a = (k, n = '') => p.evaluate((k, n) => __uji.aksi(k, n), k, n);
await cek('judul'); await a('lanjut'); await cek('sk'); await a('skok'); await cek('surat'); await a('tugas'); await cek('tugas'); await a('judul'); await a('lemari'); await cek('lemari');
await p.evaluate(() => { __uji.simpan.bintang.fill(7); }); await a('baju', 'astronot'); await cek('lemari-penuh'); await a('tugas'); await cek('tugas-penuh'); await a('surat', '11'); await cek('surat-bos');
await a('berangkat', '4'); await maju(100); await cek('main'); await a('jeda'); await cek('jeda'); await a('tamat'); await maju(60); await cek('tamat'); await a('lembur'); await maju(200); await cek('lembur');
console.log(`${ukuran} masalah: ${masalah}; galat konsol: ${galat.filter((g) => !/Manifest/.test(g)).slice(0, 5).join(' | ') || 'tidak ada'}`); await b.close();
