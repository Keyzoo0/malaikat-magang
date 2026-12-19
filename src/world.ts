// Isi panggung: latar tiap dunia dan wujud tiap benda dari mesin permainan.
// Author : Zainul - Engineer PT. Elmecon Multikencana
import { CircleGeometry, Group, Mesh, MeshLambertMaterial, RingGeometry, type Object3D } from 'three';
import { acakDari } from './level';
import { benang, patah, Pegas } from './puppets';
import type { Obj, Sim } from './sim';
import { buang, gantiGambar, potong, Rakitan, type Panggung } from './stage';

// ---------- latar ----------
const POTONG = 24; // panjang satu potongan latar (meter)
type Baris = { z: number; jarak: [number, number]; isi: [string, number][]; y?: number; gantung?: boolean; mulai?: number };
const DUNIA: Baris[][] = [
  [ // gang pagi
    { z: -8.3, jarak: [7, 9], isi: [['gunung', 1.25]] },
    { z: -5.6, jarak: [2.6, 3.6], isi: [['pohon', 1.15], ['rumah2', 1.2], ['pisangan', 1.3], ['rumah1', 1.35]] },
    { z: -2.7, jarak: [3.2, 4.1], isi: [['rumah1', 1], ['rumah2', 1], ['warung', 1.02], ['rumah1', 1.06], ['pisangan', 1]] },
    { z: -1.95, jarak: [8.5, 12], isi: [['tiang', 1]], mulai: 3 },
    { z: -1.8, jarak: [4.5, 7.5], isi: [['pagar', 0.62], ['rumput', 0.9], ['rumput', 0.8]], mulai: 2 },
    { z: -4.4, jarak: [4, 6], isi: [['mega', 0.95]], y: 8.4, gantung: true },
    { z: -2.2, jarak: [9, 13], isi: [['bendera', 1], ['spanduk', 0.95]], y: 6.7, gantung: true, mulai: 6 },
  ],
  [ // pasar siang
    { z: -8.3, jarak: [8, 10], isi: [['gunung', 1.1]] },
    { z: -5.4, jarak: [2.8, 3.8], isi: [['rumah2', 1.25], ['rumah1', 1.4], ['pohon', 1.2]] },
    { z: -2.9, jarak: [2.9, 3.5], isi: [['kios', 1.05], ['warung', 1.05], ['kios', 1], ['rumah2', 0.95]] },
    { z: -1.85, jarak: [10, 14], isi: [['tiang', 0.95]], mulai: 5 },
    { z: -2.1, jarak: [4.3, 5], isi: [['bendera', 1]], y: 6.4, gantung: true },
    { z: -4.4, jarak: [5, 8], isi: [['mega', 0.85]], y: 8.6, gantung: true },
  ],
  [ // kota sore
    { z: -7.6, jarak: [3, 4], isi: [['gedung3', 1.25], ['gedung1', 1.35], ['gedung2', 1.5]] },
    { z: -4.8, jarak: [3.4, 4.6], isi: [['gedung1', 1], ['gedung2', 1.05], ['gedung3', 0.95]] },
    { z: -2.6, jarak: [4, 6], isi: [['gedung2', 0.72], ['warung', 0.95], ['pohon', 0.9]] },
    { z: -1.9, jarak: [7, 9], isi: [['tiang', 1.05]], mulai: 2 },
    { z: -3.6, jarak: [6, 9], isi: [['mega', 0.8]], y: 8.8, gantung: true },
  ],
  [ // depan gedung MT
    { z: -7.8, jarak: [2.7, 3.4], isi: [['gedung3', 1.3], ['gedung1', 1.4]] },
    { z: -4.8, jarak: [3.6, 4.8], isi: [['gedung1', 1.1], ['gedung3', 1]] },
    { z: -2.4, jarak: [5, 7], isi: [['pohon', 0.95], ['gedung2', 0.75]] },
    { z: -1.9, jarak: [6, 8], isi: [['tiang', 1]], mulai: 2 },
    { z: -3.2, jarak: [3, 4.4], isi: [['mega', 0.9]], y: 8.7, gantung: true },
  ],
];

export class Latar {
  private readonly ada = new Map<number, Group>(); private readonly induk: Object3D; private d = 0; private benih = 1;
  constructor(induk: Object3D) { this.induk = induk; }
  ganti(d: number, benih: number): void { for (const g of this.ada.values()) buang(g); this.ada.clear(); this.d = d; this.benih = benih; }
  /** Menyiapkan potongan latar di sekitar kamera dan membuang yang sudah lewat. */
  urus(x: number): void {
    const n = Math.floor((x - 14) / POTONG), m = Math.floor((x + 16) / POTONG);
    for (let i = n; i <= m; i++) if (!this.ada.has(i)) { const g = this.buat(i); this.ada.set(i, g); this.induk.add(g); }
    for (const [i, g] of this.ada) if (i < n || i > m) { buang(g); this.ada.delete(i); }
  }
  private buat(i: number): Group {
    const r = new Rakitan();
    DUNIA[this.d].forEach((b, k) => {
      const a = acakDari(this.benih * 977 + i * 131 + k * 17);
      let x = i * POTONG + (b.mulai ?? 0) * a() + a() * 1.2, n = Math.floor(a() * b.isi.length);
      while (x < (i + 1) * POTONG) {
        const [key, s] = b.isi[n++ % b.isi.length];
        r.taruh(key, x, (b.y ?? -0.04) + (b.gantung ? (a() - 0.5) * 1.1 : 0), b.z + a() * 0.25, { s: s * (0.94 + a() * 0.12), balik: key === 'pohon' || key === 'pisangan' || key === 'rumput' ? a() < 0.5 : false, gantung: b.gantung });
        x += b.jarak[0] + a() * (b.jarak[1] - b.jarak[0]);
      }
    });
    return r.jadi();
  }
}

// ---------- benda ----------
const merah = new MeshLambertMaterial({ color: 0xe8312f }), putih = new MeshLambertMaterial({ color: 0xfffdf6 });
const gCincin = new RingGeometry(0.34, 0.5, 28), gBulat = new CircleGeometry(0.17, 20), gAlas = new CircleGeometry(0.56, 28);
const TALI: Record<string, number> = { pot: 0.6, durian: 0.55, piano: 1.78 };

class Tampil {
  readonly g = new Group(); private readonly m: Mesh; private readonly extra: Object3D[] = []; private readonly tali: Mesh[] = []; private tanda: Group | null = null;
  private readonly muncul = new Pegas(0, 130, 10); private naik = 0; private hilang = 0; mati = false; readonly o: Obj;
  constructor(o: Obj, induk: Object3D) {
    this.o = o;
    this.m = potong(o.k === 'kucing' ? 'kucing' : o.k); this.g.add(this.m); induk.add(this.g);
    if (o.k in TALI && !o.lempar) { const t = benang(14); t.position.y = TALI[o.k]; this.tali.push(t); this.g.add(t); }
    if (o.k === 'awan') for (const x of [-0.5, 0.45]) { const t = benang(12); t.position.set(x, 0.2, -0.02); this.tali.push(t); this.g.add(t); }
    if (o.k === 'pahala') { const t = benang(0.9, 0.01); t.position.y = 0.2; this.tali.push(t); }
    if (o.k === 'genangan' || o.k === 'got') { this.m.rotation.x = -Math.PI / 2; this.m.scale.set(1, 3.6, 1); this.m.position.set(0, 0.014, 0.05); this.m.castShadow = false; if (o.k === 'got') { const r = potong('rambu'); r.position.set(-1.25, 0, -0.95); r.scale.setScalar(0.9); this.extra.push(r); this.g.add(r); } }
    if (o.k === 'bakso') { this.m.position.z = -0.75; for (const x of [-0.35, 0.15]) { const u = potong('uap', false); u.position.set(x, 1.5, -0.6); this.extra.push(u); this.g.add(u); } }
    if (o.k === 'pot' || o.k === 'durian' || o.k === 'piano') {
      const t = new Group(), a = new Mesh(gCincin, merah), b = new Mesh(gBulat, merah), c = new Mesh(gAlas, putih); c.position.z = -0.006; a.receiveShadow = b.receiveShadow = c.receiveShadow = true;
      t.add(c, a, b); t.rotation.x = -Math.PI / 2; t.visible = false; this.tanda = t; induk.add(t);
    }
  }
  perbarui(dt: number, t: number, sx: number, half: number): void {
    const o = this.o, q = patah(t + o.id * 0.37), depan = o.x - sx, lihat = depan < half * 1.55 || !!o.lempar;
    const k = this.muncul.ke(lihat ? 1 : 0, dt);
    this.g.position.set(o.x, o.y, o.k === 'bola' || o.k === 'pisang' || o.k === 'kucing' ? 0.06 : o.k === 'pahala' ? 0.1 : 0);
    const bebas = o.f === 'jatuh' || o.f === 'terbang' || o.f === 'pecah';
    switch (o.k) {
      case 'pot': case 'durian': case 'piano': {
        this.m.rotation.z = o.k === 'piano' ? o.rot * 0.5 : o.rot;
        if (!bebas) { this.g.position.y += (1 - k) * 5; this.m.position.x = Math.sin(o.rot) * -0.4; if (o.f === 'diam') this.m.rotation.z = Math.sin(q * 1.6) * 0.04; }
        for (const s of this.tali) if (bebas) { this.naik += dt; s.position.y += dt * 26; s.position.x = Math.sin(this.naik * 40) * 0.12; s.visible = this.naik < 0.6; if (o.f !== 'jatuh') s.position.y += -o.vy * dt; }
        if (o.f === 'pecah') { if (o.k === 'piano') { this.m.rotation.z = 0.07 + Math.sin(Math.min(o.t, 1) * 22) * 0.05 * Math.max(0, 1 - o.t * 1.6); this.g.position.z = -0.35; } else this.m.visible = false; }
        if (this.tanda) { const a = o.f === 'goyang' || o.f === 'jatuh'; this.tanda.visible = a; if (a) { const s = (o.k === 'piano' ? 2 : 1.05) * (o.f === 'goyang' ? Math.min(1, o.t * 3) : 1) * (1 + Math.sin(t * 14) * 0.08); this.tanda.scale.set(s, s * 1.5, 1); this.tanda.position.set(o.lempar ? sx + 0.4 : o.x, 0.02, 0.05); } }
        break;
      }
      case 'pisang': case 'bola': this.m.rotation.z = o.rot; if (!bebas) this.m.scale.setScalar(Math.max(0.01, k)); break;
      case 'kucing': {
        gantiGambar(this.m, o.f === 'lari' ? 'kucing_lari' : 'kucing'); this.m.rotation.x = -(1 - k) * 1.4;
        if (o.f === 'lari') { this.m.scale.set(o.vx < 0 ? -1 : 1, 1, 1); this.m.position.y = Math.abs(Math.sin(q * 11)) * 0.22; this.m.rotation.z = Math.sin(q * 11) * 0.12; } else this.m.scale.set(1, 1 + Math.sin(q * 2.4) * 0.03, 1);
        break;
      }
      case 'awan': {
        this.g.position.y += (1 - k) * 5; const marah = o.f === 'hujan' ? 1 : Math.min(1, o.mendung); this.m.rotation.z = Math.sin(q * 2) * 0.03 + (o.f === 'hujan' ? Math.sin(t * 40) * 0.05 : 0);
        this.m.scale.set(1.12 + marah * 0.22, 1.12 + marah * 0.22 - (o.f === 'hujan' ? Math.abs(Math.sin(t * 9)) * 0.12 : 0), 1); for (const s of this.tali) s.visible = o.f !== 'terbang' || o.t < 0.2; break;
      }
      case 'genangan': this.m.scale.set(Math.max(0.01, k), 3.6 * Math.max(0.01, k), 1); break;
      case 'got': this.m.scale.set(Math.max(0.01, k), 3.6 * Math.max(0.01, k), 1); this.extra[0].rotation.x = -(1 - k) * 1.5; break;
      case 'bakso': {
        this.m.rotation.x = -(1 - k) * 1.5; this.m.rotation.z = Math.sin(q * 3) * 0.008;
        this.extra.forEach((u, i) => { const f = (t * 0.7 + i * 0.5) % 1; u.visible = o.f !== 'selesai' && k > 0.8; u.position.y = 1.55 + f * 0.75; u.scale.set(Math.sin(f * Math.PI) * 1.2 + 0.01, 1.1, 1); }); break;
      }
      case 'pahala': {
        if (o.f === 'diam') { this.m.rotation.y = q * 2.6 + o.x; this.m.position.y = Math.sin(t * 2.4 + o.x * 1.7) * 0.07; this.m.scale.setScalar(0.92 * Math.max(0.01, k)); }
        else { this.hilang += dt; this.m.rotation.y += dt * 24; this.m.position.y += dt * 4.5; this.m.scale.setScalar(Math.max(0.01, 1.35 * (1 - this.hilang / 0.32))); if (this.hilang > 0.32) this.mati = true; }
        break;
      }
    }
    if (depan < -half - 5 || o.y < -3) this.mati = true;
  }
  buang(): void { this.g.removeFromParent(); this.tanda?.removeFromParent(); }
}

export class Benda {
  private readonly ada = new Map<number, Tampil>(); private readonly tamat = new Set<number>(); private readonly induk: Object3D; private pintu: Mesh | null = null; private readonly buka = new Pegas(0, 90, 9);
  constructor(induk: Object3D) { this.induk = induk; }
  bersih(): void { for (const t of this.ada.values()) t.buang(); this.ada.clear(); this.tamat.clear(); this.pintu?.removeFromParent(); this.pintu = null; this.buka.x = 0; }
  perbarui(s: Sim, dt: number, t: number, P: Panggung): void {
    const jauh = P.half * 1.75 + 1.5;
    for (const o of s.objs) if (!this.ada.has(o.id) && !this.tamat.has(o.id) && o.x - P.x < jauh && o.x - P.x > -P.half - 4) this.ada.set(o.id, new Tampil(o, this.induk));
    for (const [id, v] of this.ada) { v.perbarui(dt, t, P.x, P.half); if (v.mati) { v.buang(); this.ada.delete(id); this.tamat.add(id); } }
    if (s.len < 1e8 && s.len - P.x < jauh) {
      if (!this.pintu) { this.pintu = potong('pintu'); this.induk.add(this.pintu); }
      this.pintu.position.set(s.len + 1.3, -0.02, -0.7); this.pintu.rotation.x = -(1 - this.buka.ke(s.len - P.x < P.half * 1.3 ? 1 : 0, dt)) * 1.5;
    }
  }
}
