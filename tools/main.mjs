// Memainkan game sungguhan di browser tanpa jendela, ukuran Samsung A32, lalu memotret tiap kejadian.
// Pakai: node tools/main.mjs <folder hasil> <level mulai> <level akhir> [jago|diam|lembur] [alamat]
// Author : Zainul - Engineer PT. Elmecon Multikencana
import fs from 'node:fs';
import { buka } from './browser.mjs';
const [, , out, dari = '1', sampai = '12', cara = 'jago', url = 'http://localhost:8091/'] = process.argv; const mulaiJam = Date.now();
fs.mkdirSync(out, { recursive: true });
const b = await buka(['--use-angle=d3d11', '--mute-audio', '--autoplay-policy=no-user-gesture-required']);
const p = await b.newPage(); const galat = [];
p.on('pageerror', (e) => galat.push(String(e))); p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warn') galat.push(m.text()); });
await p.setViewport({ width: 360, height: 780, deviceScaleFactor: 1.5, isMobile: true, hasTouch: true });
await p.evaluateOnNewDocument(() => localStorage.setItem('malaikat-magang.v1', JSON.stringify({ sk: true, bintang: Array(12).fill(location.hash === '#baru' ? 0 : 1) })));
await p.goto(url, { waitUntil: 'load' }); await p.waitForFunction(() => document.body.classList.contains('siap') && window.__uji, { timeout: 20000 });
await p.evaluate(async () => { const m = await import('/tests/bot.ts'); window.__bot = m; __uji.manual(true); });
const foto = (n) => p.screenshot({ path: `${out}/${n}.jpg`, type: 'jpeg', quality: 82 });
for (let i = 0; i < 90; i++) await p.evaluate(() => __uji.langkah(1 / 60));
if (dari === '1' && cara === 'jago') await foto('00-judul');
console.log('siap main setelah', ((Date.now() - mulaiJam) / 1000).toFixed(1), 'dtk');
for (let l = Number(dari) - 1; cara !== 'lembur' && l < Number(sampai); l++) {
  const t0 = Date.now();
  await p.evaluate((l) => { __uji.aksi('berangkat', String(l)); window.__b = { lihat: new Map(), siap: 0, kalah: 0, difoto: new Set() }; window.__r = () => 0.3; for (let i = 0; i < 240 && __uji.layar !== 'main'; i++) __uji.langkah(1 / 60); if (__uji.layar !== 'main') throw new Error('level tidak mulai'); }, l);
  let h;
  for (;;) {
    h = await p.evaluate((cara) => {
      const u = __uji, B = __b, gaya = { telat: 0.12, meleset: 0, pahala: true, seed: 1 };
      for (let n = 0; n < 240; n++) {
        const s = u.sim;
        if (cara === 'jago' && u.layar === 'main' && !s.selesai && s.t >= B.siap && s.pusing <= 0 && u.U.uBuka.value > 0.55) {
          const a = __bot.pilih(s, gaya, B.lihat, __r);
          if (a) { s.tiup(...a); for (let i = 0; i <= 6; i++) s.sambar(a[0] + ((a[2] - a[0]) * i) / 6, a[1] + ((a[3] - a[1]) * i) / 6); B.siap = s.t + 0.26; }
        }
        u.langkah(1 / 60);
        if (u.layar === 'hasil') return { tamat: true, nilai: s.nilai(), lecet: s.lecet, t: s.t.toFixed(1), pahala: `${s.pahala}/${s.total}`, mode: s.mode };
        if (cara === 'diam') { // pemain diam: foto tiap kali Suci kena
          if (s.sakit > 0.55 && s.sakit < 0.66 && !B.difoto.has('kena' + s.lecet)) { B.difoto.add('kena' + s.lecet); return { foto: `kena-${s.lecet}` }; }
          if (s.mode === 'cinta' && s.cinta > 1 && !B.difoto.has('cinta')) { B.difoto.add('cinta'); return { foto: 'cinta' }; }
          if (u.tip && !B.difoto.has(u.tip)) { B.difoto.add(u.tip); B.tungguTip = 50; }
          if (B.tungguTip > 0 && --B.tungguTip === 0) return { foto: 'tip-' + B.difoto.size };
          if (s.mode === 'kalah' && !B.difoto.has('kalah') && ++B.kalah > 45) { B.difoto.add('kalah'); return { foto: 'kalah' }; }
        }
        // saat menarik untuk difoto: benda bahaya paling dekat
        const o = s.objs.find((o) => o.k !== 'pahala' && !B.difoto.has(o.k + o.f) && Math.abs(o.x - s.x) < 2.2 && (o.f === 'jatuh' ? o.y < 4.6 : o.f === 'terbang' ? o.t > 0.12 : o.f === 'lari' ? o.t > 0.1 : o.f === 'pecah' ? o.t > 0.06 : o.f === 'hujan' || o.f === 'jalan' ? o.t > 0.3 : o.f === 'diam' && o.x - s.x < 1.6));
        if (o) { B.difoto.add(o.k + o.f); return { foto: `${o.k}-${o.f}` }; }
        if (s.y > 1 && !B.difoto.has('terbangsuci')) { B.difoto.add('terbangsuci'); return { foto: 'suci-melayang' }; }
        if (s.apes && s.apes.kena > 0.8 && !B.difoto.has('apes' + s.apes.hp)) { B.difoto.add('apes' + s.apes.hp); return { foto: 'apes-kena-' + s.apes.hp }; }
      }
      return {};
    }, cara);
    if (h.foto) await foto(`${String(l + 1).padStart(2, '0')}-${h.foto}`);
    if (h.tamat) break;
    if (Date.now() - t0 > 90000) { h = { macet: true }; break; }
  }
  for (let i = 0; i < 60; i++) await p.evaluate(() => __uji.langkah(1 / 60));
  await new Promise((r) => setTimeout(r, 900)); await foto(`${String(l + 1).padStart(2, '0')}-zz-hasil`);
  console.log(`level ${l + 1}`, JSON.stringify(h), `${((Date.now() - t0) / 1000).toFixed(0)} dtk`);
}
if (cara === 'lembur') { // mode tanpa akhir: main sampai kalah, pantau memori
  const t0 = Date.now(); await p.evaluate(() => { __uji.aksi('lembur', ''); window.__b = { lihat: new Map(), siap: 0 }; for (let i = 0; i < 240 && __uji.layar !== 'main'; i++) __uji.langkah(1 / 60); }); let h;
  do {
    h = await p.evaluate(() => { const u = __uji, B = __b; for (let n = 0; n < 400 && u.layar === 'main'; n++) { const s = u.sim; if (!s.selesai && s.t >= B.siap && s.pusing <= 0 && u.U.uBuka.value > 0.55) { const a = __bot.pilih(s, { telat: 0.2, meleset: 0.12, pahala: true, seed: 1 }, B.lihat, Math.random); if (a) { s.tiup(...a); for (let i = 0; i <= 6; i++) s.sambar(a[0] + ((a[2] - a[0]) * i) / 6, a[1] + ((a[3] - a[1]) * i) / 6); B.siap = s.t + 0.3; } } u.langkah(1 / 60); } const m = u.P.r.info; return { layar: u.layar, m: Math.floor(u.sim.x), benda: u.sim.objs.length, geometri: m.memory.geometries, tekstur: m.memory.textures, gambar: m.render.calls }; });
    console.log('  lembur', JSON.stringify(h)); if (h.m > 260 && !globalThis.f) { globalThis.f = 1; await foto('lembur'); }
  } while (h.layar === 'main' && Date.now() - t0 < 60000);
}
console.log('galat konsol:', galat.length ? galat.slice(0, 8) : 'tidak ada'); await b.close();
