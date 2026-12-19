// Uji dari awal dengan jari sungguhan: mengetuk tombol dan mengusap layar lewat peristiwa sentuh, waktu nyata, CPU diperlambat.
// Pakai: node tools/sentuh.mjs <folder hasil> <jumlah level> <perlambatan CPU> [alamat]
// Author : Zainul - Engineer PT. Elmecon Multikencana
import fs from 'node:fs';
import { buka } from './browser.mjs';
const [, , out, banyak = '1', lambat = '4', url = 'http://localhost:8091/'] = process.argv; fs.mkdirSync(out, { recursive: true });
const b = await buka(['--use-angle=d3d11', '--mute-audio']); const p = await b.newPage(); const galat = [];
p.on('pageerror', (e) => galat.push(String(e))); p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warn') galat.push(m.text()); });
await p.setViewport({ width: 360, height: 780, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const c = await p.createCDPSession(); await c.send('Emulation.setCPUThrottlingRate', { rate: Number(lambat) });
await p.goto(url + (url.includes('localhost') ? '' : '#uji'), { waitUntil: 'load' }); await p.waitForFunction(() => document.body.classList.contains('siap') && window.__uji, { timeout: 30000 });
await p.evaluate(() => { window.__f = []; let l = 0; const f = (t) => { if (l) __f.push(t - l); l = t; requestAnimationFrame(f); }; requestAnimationFrame(f); });
const tidur = (ms) => new Promise((r) => setTimeout(r, ms));
const keadaan = () => p.evaluate(() => document.getElementById('lembar').innerHTML.length + __uji.layar);
async function ketuk(aksi) { // seperti orang: tunggu lembarnya diam, ketuk tengah tombol, ulangi kalau belum berganti
  for (let lama = '', isi = null, i = 0; i < 90; i++) {
    if (isi !== null && (await keadaan()) !== isi) return;
    const r = await p.evaluate((a) => { const e = document.querySelector(`#lembar [data-aksi=${a}]`); if (!e || document.getAnimations().some((n) => n.playState !== 'finished' && e.closest('#lembar > *')?.contains(n.effect.target))) return ''; const r = e.getBoundingClientRect(), k = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return k?.closest('[data-aksi]') === e ? `${r.x.toFixed(0)},${r.y.toFixed(0)}` : ''; }, aksi);
    if (r && r === lama) { isi = await keadaan(); await p.tap(`#lembar [data-aksi=${aksi}]`); await tidur(400); lama = ''; } else lama = r;
    await tidur(110);
  }
  await p.screenshot({ path: `${out}/gagal.jpg`, type: 'jpeg', quality: 82 }); console.log('GAGAL', aksi, JSON.stringify(await p.evaluate((a) => { const e = document.querySelector(`#lembar [data-aksi=${a}]`), r = e?.getBoundingClientRect(), k = r && document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return { layar: __uji.layar, mode: __uji.sim.mode, x: __uji.sim.x, r: r && [r.x, r.y, r.width, r.height], k: k?.outerHTML.slice(0, 120) }; }, aksi)), galat.slice(0, 3));
  await b.close(); process.exit(1);
}
async function usap(x0, y0, x1, y1) {
  const t = (type, x, y) => c.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  await t('touchStart', x0, y0); for (let i = 1; i <= 4; i++) await t('touchMove', x0 + ((x1 - x0) * i) / 4, y0 + ((y1 - y0) * i) / 4); await t('touchEnd');
}
await ketuk('lanjut'); await ketuk('skok');
for (let l = 1; l <= Number(banyak); l++) {
  await ketuk(l === 1 ? 'berangkat' : 'berangkat'); const t0 = Date.now(); let n = 0, tip = new Set(), lihat = {}, jeda = false;
  await p.waitForFunction(() => __uji.layar === 'main', { timeout: 8000 }); await p.evaluate(() => { __f.length = 0; });
  for (;;) {
    const s = await p.evaluate(() => {
      const u = __uji, s = u.sim, P = u.P; if (u.layar !== 'main') return { layar: u.layar, nilai: s.nilai(), pahala: `${s.pahala}/${s.total}`, lecet: s.lecet };
      const k = (x, y) => P.keLayar(x, y); const o = s.objs.find((o) => {
        const d = o.x - s.x; if (d < -0.6 || o.k === 'pahala') return false;
        if (o.k === 'pot' || o.k === 'durian') return o.f === 'jatuh' && o.y < 5.7 && o.y > 2.2;
        if (o.k === 'genangan' || o.k === 'got') return s.y < 0.02 && d < 1.35 && d > 0.2;
        if (o.k === 'awan') return (o.f === 'jalan' || o.f === 'hujan') && Math.abs(d) < 1.6; if (o.k === 'bakso') return o.f !== 'selesai' && d < 2;
        return o.f !== 'terbang' && o.f !== 'lari' && d < 2; });
      const r = { tip: u.tip, siap: s.pusing <= 0 && s.napas > 0.2 && !s.selesai }; if (!o) return r;
      const naik = o.k === 'genangan' || o.k === 'got'; const [a, b] = naik ? [k(s.x, 0.8), k(s.x, 2.9)] : [k(o.x - 0.5, o.y + (o.k === 'bakso' ? 1.3 : 0.15)), k(o.x + 0.8, o.y + (o.k === 'bakso' ? 1.3 : 0.3))];
      return { ...r, id: o.id + (naik ? 'n' : ''), u: [...a, ...b] };
    });
    if (s.layar && s.layar !== 'jeda') { const f = (await p.evaluate(() => __f)).sort((x, y) => x - y); console.log(`level ${l}: ${s.layar} nilai ${s.nilai} pahala ${s.pahala} lecet ${s.lecet}, ${n} usapan, ${((Date.now() - t0) / 1000).toFixed(0)} dtk; bingkai median ${f[f.length >> 1].toFixed(1)} ms, p95 ${f[Math.floor(f.length * 0.95)].toFixed(1)} ms, DPR ${await p.evaluate(() => __uji.P.r.getPixelRatio())}`); break; }
    if (s.tip && !tip.has(s.tip)) { tip.add(s.tip); }
    if (s.siap && s.u && (lihat[s.id] ?? 0) < Date.now() - 420) { lihat[s.id] = Date.now(); await usap(...s.u); n++; }
    if (!jeda && n === 2) { jeda = true; await p.tap('#hud [data-aksi=jeda]'); await ketuk('teruskan'); } // uji jeda di tengah jalan
    if (Date.now() - t0 > 85000) { console.log(`level ${l}: MACET`, JSON.stringify(s)); break; }
    await tidur(45);
  }
  console.log('  petunjuk muncul:', [...tip].join(' / ') || '-'); await tidur(1500); await p.screenshot({ path: `${out}/sentuh-${l}.jpg`, type: 'jpeg', quality: 82 });
  if (l < Number(banyak)) await ketuk('surat');
}
console.log('galat konsol:', galat.filter((g) => !/Manifest/.test(g)).slice(0, 6).join(' | ') || 'tidak ada'); await b.close();
