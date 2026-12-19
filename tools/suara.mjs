// Merender semua suara tanpa speaker lalu mengukur kerasnya: harus terdengar, tidak pecah, dan efek lebih keras dari musik.
// Author : Zainul - Engineer PT. Elmecon Multikencana
import { buka } from './browser.mjs';
const b = await buka(['--mute-audio']); const p = await b.newPage(); p.on('pageerror', (e) => console.log('GALAT', String(e)));
await p.goto('http://localhost:8091/manifest.webmanifest');
const r = await p.evaluate(async () => {
  let detik = 2.2; class Palsu extends OfflineAudioContext { constructor() { super(1, 44100 * detik, 44100); } get state() { return 'running'; } }
  window.AudioContext = Palsu; const { Suara } = await import('/src/audio.ts');
  const ukur = (d) => { let puncak = 0, e = 0, akhir = 0; for (let i = 0; i < d.length; i++) { const a = Math.abs(d[i]); if (a > puncak) puncak = a; e += a * a; if (a > 0.004) akhir = i; } const n = Math.max(1, akhir); let s = 0; for (let i = 0; i < n; i++) s += d[i] * d[i]; return { puncak: +puncak.toFixed(3), rms: +Math.sqrt(s / n).toFixed(3), lama: +(akhir / 44100).toFixed(2), rusak: d.some((x) => !Number.isFinite(x)) }; };
  const hasil = {};
  for (const n of ['tiup', 'habis', 'goyang', 'putus', 'pecah', 'dug', 'piano', 'meong', 'aduh', 'hap', 'licin', 'bola', 'byur', 'hujan', 'pahala', 'mepet', 'kena', 'loncat', 'mendarat', 'tahan', 'cinta', 'ketawa', 'apeskena', 'klik', 'kertas', 'stempel', 'tirai', 'menang', 'kalah']) {
    const s = new Suara(); s.bangun(); s.berhenti(); s.musik.gain.value = 0; s.bunyi(n); hasil[n] = ukur((await s.c.startRendering()).getChannelData(0));
  }
  detik = 16;
  for (let d = 0; d < 4; d++) { const s = new Suara(); s.bangun(); s.berhenti(); s.suasana(d, 1); const l = 60 / [102, 112, 120, 134][d] / 4; for (let n = 0, t = 0.05; t < detik - 0.6; n = (n + 1) % 256, t += l) s.ketuk(n, t, l); hasil['musik dunia ' + (d + 1)] = ukur((await s.c.startRendering()).getChannelData(0)); }
  return hasil;
});
let buruk = 0; const musik = Math.max(...Object.entries(r).filter(([k]) => k.startsWith('musik')).map(([, v]) => v.rms));
for (const [k, v] of Object.entries(r)) { const m = []; if (v.rusak) m.push('NaN'); if (v.puncak > 0.99) m.push('pecah'); if (v.puncak < 0.05) m.push('terlalu pelan'); if (m.length) buruk++; console.log(k.padEnd(15), `puncak ${v.puncak}`.padEnd(15), `rms ${v.rms}`.padEnd(11), `${v.lama} dtk`, m.join(', ')); }
console.log(`rms musik paling keras ${musik}; bermasalah: ${buruk}`); await b.close();
