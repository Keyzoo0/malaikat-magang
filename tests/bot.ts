// Pemain tiruan untuk menguji semua level. `telat` = waktu reaksi (detik), `meleset` = galat usapan (meter).
// Author : Zainul - Engineer PT. Elmecon Multikencana
import { DT, Sim, TINGGI, type Obj } from '../src/sim.ts';
import { acakDari } from '../src/level.ts';

export interface Gaya { telat: number; meleset: number; pahala: boolean; seed: number }
export const JAGO: Gaya = { telat: 0.12, meleset: 0, pahala: true, seed: 1 };
type Usap = [number, number, number, number];

export function main(s: Sim, gaya: Gaya | null, maksDetik = 180, tiapLangkah?: (s: Sim) => void): Sim {
  const r = acakDari(gaya?.seed ?? 1);
  const lihat = new Map<number, number>();
  let siap = 0, n = 0;
  const g = (n: number) => n + (r() + r() - 1) * (gaya?.meleset ?? 0);
  while (!s.selesai && s.t < maksDetik) {
    if (gaya && n++ % 4 === 0 && s.t >= siap && s.pusing <= 0) {
      const a = pilih(s, gaya, lihat, r);
      if (a) {
        const [ax, ay, bx, by] = [g(a[0]), g(a[1]), g(a[2]), g(a[3])];
        if (s.tiup(ax, ay, bx, by)) for (let i = 0; i <= 6; i++) s.sambar(ax + ((bx - ax) * i) / 6, ay + ((by - ay) * i) / 6);
        siap = s.t + 0.26;
      }
    }
    s.step(DT); s.ev.length = 0; tiapLangkah?.(s);
  }
  return s;
}

export function pilih(s: Sim, g: Gaya, lihat: Map<number, number>, r: () => number): Usap | null {
  // Benda disadari begitu masuk layar (3,9 m di depan) atau mulai goyang, ditambah waktu reaksi yang tidak selalu sama.
  const sadar = (o: Obj) => {
    const mulai = o.k === 'pot' || o.k === 'durian' || o.k === 'piano' ? o.f !== 'diam' : o.x - s.x < 3.9;
    if (!mulai) return false;
    if (!lihat.has(o.id)) lihat.set(o.id, s.t + g.telat * (0.6 + r() * 1.4));
    return s.t >= lihat.get(o.id)!;
  };
  const urut = s.objs.filter((o) => Sim.bahaya(o)).sort((a, b) => a.x - b.x);
  for (const o of urut) {
    const d = o.x - s.x;
    if (d < -1.6 || d > 5.5) continue;
    if (!sadar(o)) continue;
    const samping = (y: number): Usap => [o.x - 0.5, y, o.x + 0.5, y];
    if ((o.k === 'pot' || o.k === 'durian') && o.f === 'jatuh' && o.y < 6.4) return o.lempar ? [o.x, o.y - 0.4, o.x, o.y + 0.4] : samping(o.y);
    if ((o.k === 'pisang' || o.k === 'kucing') && d < 2.6) return samping(0.3);
    if (o.k === 'bola' && o.f === 'jalan' && d < 3.4 && d > 0) return samping(0.4);
    if (o.k === 'awan' && o.f !== 'diam') return samping(o.y);
    if (o.k === 'bakso' && d < 2.6) return samping(1.3);
    if (o.k === 'piano' && (o.f === 'goyang' || o.f === 'jatuh') && d < 2.6 && d > -0.5 && s.tahan <= 0) return [s.x + 0.5, 1.4, s.x - 0.5, 1.4];
    if ((o.k === 'genangan' || o.k === 'got') && d > 0 && d < 1.35 && s.diTanah) return [s.x, 0.8, s.x, 1.8];
  }
  if (!g.pahala || s.napas < 0.62) return null;
  const p = s.objs.filter((o) => o.k === 'pahala' && o.f === 'diam' && o.y > TINGGI + 1.2 && o.x > s.x - 1.2 && o.x < s.x + 3.4);
  if (p.length === 0) return null;
  const a = p[0], b = p[p.length - 1];
  return [a.x - 0.2, a.y, b.x + 0.2, b.y];
}
