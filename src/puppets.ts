// Boneka kertas yang digerakkan seperti stop-motion: gerak badan 12 gambar per detik, perpindahan tetap mulus.
// Author : Zainul - Engineer PT. Elmecon Multikencana
import { Group, Mesh, MeshBasicMaterial, PlaneGeometry } from 'three';
import type { Baju } from './sim';
import { gantiGambar, potong, TINTA } from './stage';

const M = 1 / 140; // piksel gambar ke meter
const FPS = 12;
export const patah = (t: number) => Math.floor(t * FPS) / FPS;

/** Pegas teredam: dipakai untuk semua gerak yang "membal". */
export class Pegas {
  x: number; v = 0; private readonly k: number; private readonly c: number;
  constructor(x = 0, k = 170, c = 13) { this.x = x; this.k = k; this.c = c; }
  ke(t: number, dt: number): number { const n = Math.max(1, Math.ceil(dt / 0.012)), h = dt / n; for (let i = 0; i < n; i++) { this.v += ((t - this.x) * this.k - this.v * this.c) * h; this.x += this.v * h; } return this.x; }
}
const gBenang = new PlaneGeometry(1, 1).translate(0, 0.5, 0), bBenang = new MeshBasicMaterial({ color: TINTA }); // dipakai bersama supaya memori tidak bertambah
export function benang(p: number, tebal = 0.014): Mesh { const m = new Mesh(gBenang, bBenang); m.scale.set(tebal, p, 1); return m; }
function sendi(key: string, x: number, y: number, z: number): Mesh { const m = potong(key); m.position.set(x * M, y * M, z); m.userData.key = key; return m; }

export type WajahSuci = 'normal' | 'happy' | 'shock' | 'love' | 'hurt';
export interface LagakSuci { gaya: 'jalan' | 'melayang' | 'cinta' | 'sakit' | 'tahan' | 'lari' | 'senang' | 'rebah' | 'diam'; laju: number }

export class Suci {
  readonly root = new Group(); private readonly isi = new Group(); private readonly badan = new Group(); private readonly kepala = new Group();
  private readonly wajah: Mesh; private readonly rambut: Mesh; private readonly torso: Mesh; private readonly kaki: Mesh[]; private readonly lengan: Mesh[]; private readonly tas: Mesh;
  private langkah = 0; readonly gepeng = new Pegas(1, 260, 11); private rebah = new Pegas(0, 60, 6); private condong = new Pegas(0, 120, 10); baju: Baju = 'kemeja';

  constructor() {
    const pinggang = 104 + 50;
    this.kaki = [sendi('suci_kaki_kemeja', -15, 104, -0.012), sendi('suci_kaki_kemeja', 17, 104, -0.004)];
    this.badan.position.y = pinggang * M;
    this.torso = sendi('suci_badan_kemeja', 0, 0, 0.02);
    this.lengan = [sendi('suci_lengan_kemeja', -33, 56, -0.02), sendi('suci_lengan_kemeja', 33, 56, 0.055)];
    this.tas = sendi('suci_tas', 0, -86, -0.015); this.lengan[0].add(this.tas);
    this.wajah = sendi('suci_normal', 0, 0, 0.04); this.rambut = sendi('suci_hair', 0, 92, -0.045);
    this.kepala.position.set(0, 64 * M, 0); this.kepala.add(this.wajah, this.rambut);
    this.badan.add(this.torso, ...this.lengan, this.kepala);
    this.isi.add(...this.kaki, this.badan); this.root.add(this.isi);
  }
  pakai(b: Baju): void {
    this.baju = b; gantiGambar(this.torso, `suci_badan_${b}`);
    for (const l of this.lengan) gantiGambar(l, `suci_lengan_${b}`);
    for (const k of this.kaki) gantiGambar(k, `suci_kaki_${b}`);
    this.gepeng.v = 6;
  }
  muka(w: WajahSuci): void { gantiGambar(this.wajah, `suci_${w}`); }

  gerak(dt: number, t: number, l: LagakSuci): void {
    this.langkah += dt * l.laju * 2.35;
    const p = patah(this.langkah / 3) * 3, q = patah(t), s = Math.sin(p * 2), kuat = l.gaya === 'lari' ? 0.85 : 0.5;
    const [k1, k2] = this.kaki, [a1, a2] = this.lengan;
    let angkat = 0, r1 = 0.12, r2 = -0.12, g1 = 0, g2 = 0, kep = Math.sin(q * 2.1) * 0.03, con = 0;
    switch (l.gaya) {
      case 'jalan': case 'lari': g1 = s * kuat; g2 = -s * kuat; r1 = -s * kuat * 0.8; r2 = s * kuat * 0.9; angkat = Math.abs(Math.cos(p * 2)) * 0.07; kep = s * 0.05; con = l.gaya === 'lari' ? -0.16 : -0.03; break;
      case 'melayang': g1 = 0.35 + Math.sin(q * 9) * 0.2; g2 = -0.2 + Math.sin(q * 9 + 2) * 0.25; r1 = -2.2 + Math.sin(q * 11) * 0.25; r2 = 2.2 - Math.sin(q * 11) * 0.25; kep = 0.08; break;
      case 'tahan': g1 = 0.4; g2 = 0.25; r1 = -1.1; r2 = 1.5 + Math.sin(q * 20) * 0.1; con = 0.28; break;
      case 'cinta': r1 = -1.35 + Math.sin(q * 6) * 0.12; r2 = 1.35 - Math.sin(q * 6) * 0.12; kep = Math.sin(q * 5) * 0.12; con = -0.14; break;
      case 'sakit': g1 = -0.4; g2 = 0.5; r1 = -1.9; r2 = 1.9; kep = Math.sin(q * 40) * 0.12; con = 0.16; break;
      case 'senang': angkat = Math.abs(Math.sin(t * 6)) * 0.42; r1 = -2.5 + Math.sin(q * 14) * 0.3; r2 = 2.5 - Math.sin(q * 14) * 0.3; g1 = -0.25 * angkat; g2 = 0.25 * angkat; kep = Math.sin(q * 7) * 0.1; break;
      case 'rebah': g1 = 0.25; g2 = -0.3 + Math.sin(q * 5) * 0.12; r1 = -2.6; r2 = 2.3; kep = 0.12; break;
      default: break;
    }
    k1.rotation.z = g1; k2.rotation.z = g2; a1.rotation.z = r1; a2.rotation.z = r2; this.tas.rotation.z = -r1 * 0.75;
    const c = this.condong.ke(con, dt), sq = this.gepeng.ke(1, dt);
    this.badan.rotation.z = c; this.kepala.rotation.z = kep - c * 0.5; this.rambut.rotation.z = c * 0.7 + Math.sin(q * 3) * 0.04 - (l.gaya === 'melayang' ? 0.1 : 0);
    this.badan.position.y = 154 * M + angkat; k1.position.y = k2.position.y = 104 * M + angkat * 0.6;
    this.root.scale.set(1 + (1 - sq) * 0.7, Math.max(0.12, sq), 1);
    // kalah: tumbang ke depan seperti boneka kertas yang lepas dari dudukannya, memantul sekali di lantai
    const jatuh = this.rebah; jatuh.ke(l.gaya === 'rebah' ? 1.62 : 0, dt); if (jatuh.x > 1.52) { jatuh.x = 1.52; jatuh.v *= -0.38; }
    this.isi.rotation.z = -Math.max(0, jatuh.x); this.isi.position.y = Math.sin(Math.max(0, jatuh.x)) * 0.4;
  }
}

export type WajahZ = 'normal' | 'tiup' | 'pusing' | 'senang';
export class Zainul {
  readonly root = new Group(); private readonly isi = new Group(); private readonly kepala = new Group(); private readonly wajah: Mesh; private readonly halo: Mesh;
  private readonly sayap: Group[] = []; private readonly lengan: Mesh[]; private readonly sarung: Mesh; private readonly tali: Mesh;
  private miring = new Pegas(0, 70, 5); private kibas = 0; readonly gepeng = new Pegas(1, 240, 11);
  constructor(skala = 0.66) {
    const badan = sendi('z_badan', 0, 0, 0); this.sarung = sendi('z_sarung', 0, -48, -0.02);
    this.lengan = [sendi('z_lengan', -44, 42, 0.03), sendi('z_lengan', 44, 42, 0.03)];
    this.wajah = sendi('z_normal', 0, 0, 0.05); this.halo = sendi('z_halo', 0, 112, 0.02); this.kepala.position.y = 50 * M; this.kepala.add(this.wajah, this.halo);
    for (const d of [-1, 1]) { const g = new Group(), s = sendi('z_sayap', 0, 0, 0); g.position.set(d * 14 * M, 26 * M, -0.06); g.scale.x = d; g.add(s); this.sayap.push(g); }
    this.tali = benang(14); this.tali.position.set(0, (50 + 112 + 48) * M, 0.02);
    this.isi.add(...this.sayap, this.sarung, badan, ...this.lengan, this.kepala, this.tali); this.isi.scale.setScalar(skala); this.root.add(this.isi);
  }
  muka(w: WajahZ): void { gantiGambar(this.wajah, `z_${w}`); }
  /** vx = laju mendatar (untuk ayunan tali), tiup = 0..1, arah = sudut tiupan */
  gerak(dt: number, t: number, o: { vx: number; tiup: number; arah: number; pusing: boolean; senang: boolean }): void {
    const q = patah(t);
    this.kibas += dt * (o.tiup > 0 ? 26 : o.senang ? 18 : 9);
    const f = Math.sin(patah(this.kibas / 4) * 4);
    this.sayap.forEach((s) => { s.rotation.y = s.scale.x * -(0.35 + f * 0.55); s.rotation.z = s.scale.x * f * 0.1; });
    const m = this.miring.ke(Math.max(-0.5, Math.min(0.5, -o.vx * 0.055)) + (o.pusing ? Math.sin(t * 9) * 0.25 : 0), dt);
    const kiri = Math.abs(o.arah) > Math.PI / 2, tiupMiring = o.tiup * (kiri ? o.arah - Math.sign(o.arah || 1) * Math.PI : o.arah) * 0.55;
    this.isi.rotation.z = m + tiupMiring; this.tali.rotation.z = -this.isi.rotation.z; this.tali.visible = o.tiup < 0.6 || Math.abs(this.isi.rotation.z) < 0.4;
    this.sarung.rotation.z = -m * 0.9 + Math.sin(q * 3.1) * 0.05 - tiupMiring * 0.6;
    const [a1, a2] = this.lengan, buka = o.tiup;
    a1.rotation.z = (o.senang ? -2.5 + f * 0.3 : -0.16) * (1 - buka) + buka * (kiri ? -1.7 : 1.2) + Math.sin(q * 2.3) * 0.05;
    a2.rotation.z = (o.senang ? 2.5 - f * 0.3 : 0.16) * (1 - buka) + buka * (kiri ? -1.2 : 1.7) - Math.sin(q * 2.3) * 0.05;
    this.kepala.rotation.z = Math.sin(q * 1.9) * 0.05 + (o.pusing ? Math.sin(t * 12) * 0.2 : 0); this.halo.rotation.z = Math.sin(q * 4.3) * 0.09 - m * 0.6;
    const s = this.gepeng.ke(1, dt); this.isi.scale.set(0.66 * (1 + (1 - s) * 0.7), 0.66 * Math.max(0.2, s), 0.66);
  }
}

export class Apes {
  readonly root = new Group(); private readonly m: Mesh; private readonly tali: Mesh[]; readonly gepeng = new Pegas(1, 220, 8);
  constructor() {
    this.m = sendi('apes', 0, 0, 0.1); this.tali = [-0.7, 0.75].map((x) => { const b = benang(12, 0.018); b.position.set(x, 0.5, 0.06); return b; });
    this.root.add(...this.tali, this.m);
  }
  gerak(dt: number, t: number, kena: number, tamat: boolean): void {
    gantiGambar(this.m, kena > 0 || tamat ? 'apes_kena' : 'apes');
    const q = patah(t), s = this.gepeng.ke(tamat ? 0.45 : 1, dt);
    this.m.scale.set(1 + (1 - s) * 0.4, Math.max(0.15, s), 1);
    this.m.rotation.z = tamat ? this.m.rotation.z - dt * 7 : Math.sin(q * 2.3) * 0.07 + (kena > 0 ? Math.sin(t * 38) * 0.16 : 0);
    for (const b of this.tali) b.visible = !tamat;
  }
}
