// Mengukur kurva kesulitan: pemain tiruan dengan reaksi dan ketepatan berbeda, banyak benih.
// Pakai: node --import ./tests/hooks.mjs tests/kesulitan.ts <nama gaya>
// Author : Zainul - Engineer PT. Elmecon Multikencana
import { Sim } from '../src/sim.ts';
import { acakDari, denah, Lembur, LEVEL } from '../src/level.ts';
import { main } from './bot.ts';
const N = 24;
const GAYA: Record<string, [number, number]> = { santai: [0.8, 0.7], biasa: [0.5, 0.5], lincah: [0.3, 0.3] };
const nama = process.argv[2] ?? 'biasa';
const [telat, meleset] = GAYA[nama];
const out: string[] = [];
LEVEL.forEach((l, i) => {
  let lolos = 0, bintang = 0, lecet = 0, detik = 0;
  for (let seed = 1; seed <= N; seed++) { const s = main(new Sim(denah(l)), { telat, meleset, pahala: true, seed: seed * 31 + i }); lolos += +(s.mode === 'menang'); bintang += s.nilai().filter(Boolean).length; lecet += s.lecet; detik += s.t; }
  out.push(`${nama.padEnd(7)} ${String(i + 1).padStart(2)} ${l.tempat.padEnd(26)} lolos ${String(Math.round((lolos / N) * 100)).padStart(3)}%  bintang ${(bintang / N).toFixed(1)}  lecet ${(lecet / N).toFixed(1)}  ${(detik / N).toFixed(0)} dtk`);
});
const j: number[] = [];
for (let seed = 1; seed <= 15; seed++) {
  const lem = new Lembur(acakDari(seed));
  const s = new Sim({ items: lem.lanjut(20), len: 1e9, speed: 1.5 });
  main(s, { telat, meleset, pahala: false, seed }, 200, (q) => { lem.urus(q); });
  j.push(s.x);
}
j.sort((a, b) => a - b);
out.push(`${nama.padEnd(7)} lembur: median ${j[7].toFixed(0)} m, terpendek ${j[0].toFixed(0)} m, terjauh ${j[14].toFixed(0)} m`);
console.log(out.join('\n'));
