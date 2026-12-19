// Mesin permainan murni (tanpa gambar): Suci berjalan sendiri, pemain meniup angin.
// Semua benda tunduk pada satu aturan: angin mendorong. Termasuk Suci.
// Author : Zainul - Engineer PT. Elmecon Multikencana

export type Haz = 'pot' | 'durian' | 'pisang' | 'bola' | 'piano' | 'awan' | 'genangan' | 'got' | 'kucing' | 'bakso';
export type Kind = Haz | 'pahala';
export type Fase = 'diam' | 'goyang' | 'jatuh' | 'terbang' | 'lari' | 'pecah' | 'jalan' | 'hujan' | 'selesai';
export type Baju = 'kemeja' | 'daster' | 'hujan' | 'kebaya' | 'astronot' | 'blazer';

export interface Obj {
  id: number; k: Kind; x: number; y: number; vx: number; vy: number; rot: number; vr: number;
  f: Fase; t: number;
  /** tiupan yang masih dibutuhkan (durian 2) */ hp: number;
  /** lama awan menaungi Suci */ mendung: number;
  /** dilempar Si Apes: kalau ditiup, balik ke pengirim */ lempar?: boolean;
  /** sedang melayang balik ke Si Apes */ balik?: boolean;
}
export type Ev =
  | { e: 'tiup'; x: number; y: number; dx: number; dy: number; kena: boolean }
  | { e: 'habis' }
  | { e: 'terbang' | 'retak' | 'goyang' | 'jatuh' | 'hancur' | 'kabur' | 'hujan' | 'sadar' | 'cinta' | 'ambil'; o: Obj }
  | { e: 'mepet'; x: number; y: number }
  | { e: 'loncat' | 'mendarat' | 'tahan' | 'dorong' | 'cepat' }
  | { e: 'kena'; k: Haz; x: number; y: number }
  | { e: 'kalah' } | { e: 'menang' }
  | { e: 'apesDatang' } | { e: 'apesLempar'; k: Haz } | { e: 'apesKena'; hp: number } | { e: 'apesTamat' };

export interface Item { k: Kind; x: number; y?: number }
export interface Denah { items: Item[]; len: number; speed: number; bos?: boolean }

export const DT = 1 / 120;
export const G = 7;
export const TINGGI = 2.45; // tinggi badan Suci, meter
export const BIAYA = 0.2; // napas per tiupan (lima tiupan penuh)
export const PULIH = 0.36; // napas pulih per detik
export const JANGKAU = 0.95; // jarak benda dari usapan yang masih tertiup
const LEBAR: Partial<Record<Kind, number>> = { genangan: 0.62, got: 0.68 };
export const TINGGI_JATUH = { pot: 7.2, durian: 7.6, piano: 8.6 } as const;
const GOYANG = { pot: 0.8, durian: 0.95, piano: 1.35 } as const;

/** Jarak titik ke ruas garis. */
export function jarak(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const dx = bx - ax, dy = by - ay;
  const l = dx * dx + dy * dy;
  const t = l === 0 ? 0 : Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l));
  return Math.hypot(px - ax - dx * t, py - ay - dy * t);
}
/** Jarak usapan ke badan Suci (garis tegak). */
function jarakBadan(ax: number, ay: number, bx: number, by: number, cx: number, cy0: number, cy1: number): number {
  let m = Infinity;
  for (let i = 0; i <= 8; i++) { const t = i / 8; m = Math.min(m, jarak(ax + (bx - ax) * t, ay + (by - ay) * t, cx, cy0, cx, cy1)); }
  return m;
}

export class Sim {
  t = 0; x = 0; y = 0; vy = 0;
  mode: 'jalan' | 'cinta' | 'menang' | 'kalah' = 'jalan';
  tahan = 0; dorong = 0; kebal = 0; sakit = 0; cinta = 0; tMenang = 0;
  hati: number; readonly hatiMaks: number;
  napas = 1; pusing = 0; tiupT = -9;
  pahala = 0; mepet = 0; lecet = 0;
  readonly total: number;
  objs: Obj[] = []; ev: Ev[] = [];
  len: number;
  speed: number; readonly g: number; readonly angkat: number; readonly tahanAir: boolean;
  apes: { x: number; y: number; hp: number; t: number; kena: number; n: number; tamat: boolean } | null = null;
  private id = 1;
  readonly denah: Denah; readonly baju: Baju;

  constructor(denah: Denah, baju: Baju = 'kemeja', hati?: number) {
    this.denah = denah; this.baju = baju;
    this.hatiMaks = hati ?? (baju === 'blazer' ? 4 : 3);
    this.hati = this.hatiMaks;
    this.speed = denah.speed * (baju === 'kebaya' ? 0.88 : 1);
    this.g = G * (baju === 'astronot' ? 0.7 : 1);
    this.angkat = baju === 'daster' ? 1.16 : 1;
    this.tahanAir = baju === 'hujan';
    this.len = denah.len;
    for (const i of denah.items) this.tambah(i);
    this.total = this.objs.filter((o) => o.k === 'pahala').length;
    if (denah.bos) this.apes = { x: 9, y: 9, hp: 5, t: 2.6, kena: 0, n: 0, tamat: false };
  }

  tambah(i: Item): Obj {
    const y = i.y ?? (i.k === 'pot' || i.k === 'durian' || i.k === 'piano' ? TINGGI_JATUH[i.k] : i.k === 'awan' ? 5.5 : i.k === 'bola' ? 0.35 : 0);
    const o: Obj = { id: this.id++, k: i.k, x: i.x, y, vx: 0, vy: 0, rot: 0, vr: 0, f: 'diam', t: 0, hp: i.k === 'durian' ? 2 : 1, mendung: 0 };
    this.objs.push(o);
    return o;
  }

  get diTanah(): boolean { return this.y <= 0 && this.vy <= 0; }
  get selesai(): boolean { return this.mode === 'kalah' || this.mode === 'menang'; }
  /** Benda ini masih bisa mencelakai Suci? */
  static bahaya(o: Obj): boolean { return o.k !== 'pahala' && (o.f === 'diam' || o.f === 'goyang' || o.f === 'jatuh' || o.f === 'jalan' || o.f === 'hujan'); }

  /** Usapan pemain dari (ax,ay) ke (bx,by) dalam meter. Usapan sangat pendek dianggap ketukan = angin ke atas. */
  tiup(ax: number, ay: number, bx: number, by: number): boolean {
    if (this.selesai || this.pusing > 0) return false;
    if (this.napas < BIAYA - 1e-6) { this.pusing = 1.1; this.ev.push({ e: 'habis' }); return false; }
    this.napas -= BIAYA; this.tiupT = this.t;
    let dx = bx - ax, dy = by - ay;
    const l = Math.hypot(dx, dy);
    if (l < 0.22) { dx = 0; dy = 1; } else { dx /= l; dy /= l; }
    if (l > 3) { bx = ax + dx * 3; by = ay + dy * 3; }
    let kena = false;
    for (const o of this.objs) {
      if (o.f === 'terbang' || o.f === 'lari' || o.f === 'pecah' || o.f === 'selesai') continue;
      const tebal = o.k === 'bakso' ? 0.75 : o.k === 'awan' ? 0.5 : 0;
      const cy = o.k === 'bakso' ? o.y + 1.3 : o.k === 'kucing' ? o.y + 0.4 : o.y + 0.1;
      if (jarak(o.x, cy, ax, ay, bx, by) > JANGKAU + tebal) continue;
      if (o.k === 'pahala') { this.ambil(o); continue; }
      if (this.dorongBenda(o, dx, dy)) kena = true;
    }
    if (!kena && this.mode !== 'cinta' && jarakBadan(ax, ay, bx, by, this.x, this.y + 0.2, this.y + TINGGI) < 0.9) kena = this.dorongSuci(dx, dy);
    this.ev.push({ e: 'tiup', x: (ax + bx) / 2, y: (ay + by) / 2, dx, dy, kena });
    return true;
  }

  /** Lanjutan usapan: tangan Zainul masih bisa menyambar pahala sesaat setelah meniup. */
  sambar(x: number, y: number): void {
    if (this.selesai || this.t - this.tiupT > 0.4) return;
    for (const o of this.objs) if (o.k === 'pahala' && o.f === 'diam' && Math.hypot(o.x - x, o.y - y) < 0.8) this.ambil(o);
  }

  private dorongBenda(o: Obj, dx: number, dy: number): boolean {
    const ke = Math.abs(dx) > 0.3 ? Math.sign(dx) : Math.sign(o.x - this.x) || 1;
    switch (o.k) {
      case 'pot': case 'durian': case 'pisang': case 'bola': {
        if (o.k === 'durian' && --o.hp > 0) { // berat: tiupan pertama cuma menahan
          if (o.f !== 'jatuh') { o.f = 'jatuh'; o.t = 0; }
          o.vy = 3.1; o.vx = dx * 0.5; o.vr = ke * 3; this.ev.push({ e: 'retak', o }); return true;
        }
        const mepet = (o.k === 'pot' || o.k === 'durian') && o.f === 'jatuh' && Math.abs(o.x - this.x) < 0.95 && o.y - this.y - TINGGI < 0.85;
        o.f = 'terbang'; o.t = 0; o.vr = -ke * 11;
        if (o.lempar && this.apes && !this.apes.tamat && dy > -0.5) o.balik = true;
        else { o.vx = ke * (4 + 3.5 * Math.abs(dx)); o.vy = 3.2 + 3.4 * Math.max(0, dy); }
        this.ev.push({ e: 'terbang', o });
        if (mepet) { this.mepet++; this.napas = Math.min(1, this.napas + 0.3); this.ev.push({ e: 'mepet', x: o.x, y: o.y }); }
        return true;
      }
      case 'awan': o.f = 'terbang'; o.t = 0; o.vx = ke * 6.5; o.vy = 0.8 + Math.max(0, dy) * 3; this.ev.push({ e: 'terbang', o }); return true;
      case 'kucing': o.f = 'lari'; o.t = 0; o.vx = (Math.abs(dx) > 0.3 ? Math.sign(dx) : 1) * 5.2; this.ev.push({ e: 'kabur', o }); return true;
      case 'bakso':
        o.f = 'selesai'; o.t = 0; this.ev.push({ e: 'sadar', o });
        if (this.mode === 'cinta') { this.mode = 'jalan'; this.dorong = 0.35; }
        return true;
      default: return false; // piano, genangan, got: tidak mempan ditiup. Urus Suci-nya.
    }
  }

  private dorongSuci(dx: number, dy: number): boolean {
    if (dy > 0.55) {
      this.vy = (this.diTanah ? 4.95 : Math.max(this.vy, 0) * 0.3 + 3.3) * this.angkat;
      this.y = Math.max(this.y, 0.01);
      this.ev.push({ e: 'loncat' });
    } else if (dx < -0.45) { this.tahan = 0.95; this.dorong = 0; this.ev.push({ e: 'tahan' }); }
    else if (dx > 0.45) { this.dorong = 0.5; this.tahan = 0; this.ev.push({ e: 'dorong' }); }
    else if (dy < -0.55 && this.y > 0) { this.vy = -7; this.ev.push({ e: 'cepat' }); }
    else return false;
    return true;
  }

  private ambil(o: Obj): void { if (o.f !== 'diam') return; o.f = 'selesai'; o.t = 0; this.pahala++; this.ev.push({ e: 'ambil', o }); }

  private lukai(k: Haz, x: number, y: number): boolean {
    if (this.kebal > 0 || this.selesai) return false;
    this.hati--; this.lecet++; this.kebal = 1.7; this.sakit = 0.75; this.dorong = 0;
    this.ev.push({ e: 'kena', k, x, y });
    if (this.hati <= 0) { this.mode = 'kalah'; this.ev.push({ e: 'kalah' }); }
    return true;
  }

  step(dt = DT): void {
    this.t += dt;
    this.pusing = Math.max(0, this.pusing - dt);
    this.napas = Math.min(1, this.napas + PULIH * (this.pusing > 0 ? 1.5 : 1) * dt);
    if (this.mode === 'menang') { this.tMenang += dt; return; }
    if (this.mode === 'kalah') { this.jalankanBenda(dt); return; }
    this.kebal = Math.max(0, this.kebal - dt);
    this.sakit = Math.max(0, this.sakit - dt);
    let v = this.speed;
    if (this.tahan > 0) { v = -0.28; this.tahan -= dt; }
    else if (this.dorong > 0) { v = this.speed * 2.7; this.dorong -= dt; }
    if (this.sakit > 0) v *= 0.15;
    if (this.mode === 'cinta') v = 0;
    if (this.y > 0.02 && this.tahan <= 0 && this.sakit <= 0) v = Math.max(v, 1.65); // selagi melayang, angin ikut mendorong ke depan
    this.x += v * dt;
    if (this.y > 0 || this.vy > 0) {
      this.vy -= this.g * dt; this.y += this.vy * dt;
      if (this.y <= 0) { this.y = 0; this.vy = 0; this.ev.push({ e: 'mendarat' }); }
    }
    this.jalankanBenda(dt);
    if (this.apes) this.jalankanApes(dt);
    if (this.mode === 'jalan' && this.x >= this.len && (!this.apes || this.apes.tamat)) { this.mode = 'menang'; this.ev.push({ e: 'menang' }); }
  }

  private jalankanBenda(dt: number): void {
    const sx = this.x, sy = this.y;
    for (const o of this.objs) {
      o.t += dt;
      const jauh = o.x - sx;
      if (o.f === 'terbang') { this.terbangkan(o, dt); continue; }
      if (o.f === 'lari') { o.x += o.vx * dt; if (o.t > 3) o.f = 'selesai'; continue; }
      if (o.f === 'pecah' || o.f === 'selesai') continue;
      switch (o.k) {
        case 'pahala': if (Math.abs(jauh) < 0.6 && o.y > sy - 0.2 && o.y < sy + TINGGI + 0.35) this.ambil(o); break;
        case 'pot': case 'durian': case 'piano': {
          if (o.f === 'diam') {
            // jatuhnya dihitung supaya tiba persis di kepala Suci kalau dibiarkan
            const tJatuh = Math.sqrt((2 * (o.y - (o.k === 'piano' ? 1.9 : TINGGI))) / G);
            if (jauh <= this.speed * (GOYANG[o.k] + tJatuh) && jauh > -1) { o.f = 'goyang'; o.t = 0; this.ev.push({ e: 'goyang', o }); }
          } else if (o.f === 'goyang') {
            o.rot = Math.sin(o.t * 26) * 0.12 * Math.min(1, o.t * 2);
            if (o.t >= GOYANG[o.k]) { o.f = 'jatuh'; o.t = 0; o.vy = 0; this.ev.push({ e: 'jatuh', o }); }
          } else {
            o.vy -= G * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.rot += o.vr * dt;
            const lebar = o.k === 'piano' ? 1.2 : 0.72, lantai = o.k === 'piano' ? 0.35 : 0.2;
            if (Math.abs(o.x - sx) < lebar && o.y - 0.3 < sy + TINGGI && o.y > sy && this.lukai(o.k, o.x, o.y) && o.k !== 'piano') {
              o.f = 'pecah'; o.t = 0; this.ev.push({ e: 'hancur', o }); break;
            }
            if (o.y <= lantai) { o.y = lantai; o.f = 'pecah'; o.t = 0; o.vy = 0; this.ev.push({ e: 'hancur', o }); }
          }
          break;
        }
        case 'pisang': case 'kucing':
          if (o.y > 0) { o.vy -= G * dt; o.y = Math.max(0, o.y + o.vy * dt); o.x += o.vx * dt; if (o.y === 0) o.vx = 0; }
          if (Math.abs(jauh) < 0.42 && sy < 0.45 && o.y < 0.5 && this.lukai(o.k, o.x, 0.5)) {
            o.t = 0;
            if (o.k === 'kucing') { o.f = 'lari'; o.vx = 5.2; this.ev.push({ e: 'kabur', o }); } else { o.f = 'terbang'; o.vx = -3; o.vy = 4; o.vr = 12; }
          }
          break;
        case 'bola':
          if (o.f === 'diam') { if (jauh < 5.6) { o.f = 'jalan'; o.t = 0; o.vx = -1.75; this.ev.push({ e: 'goyang', o }); } break; }
          if (o.y > 0.35) { o.vy -= G * dt; o.y = Math.max(0.35, o.y + o.vy * dt); } else { o.y = 0.35; o.vx = -1.75; }
          o.x += o.vx * dt; o.rot -= (o.vx * dt) / 0.35;
          if (Math.abs(o.x - sx) < 0.5 && sy < 0.62 && o.y < 1.2 && this.lukai('bola', o.x, 0.5)) { o.f = 'terbang'; o.t = 0; o.vx = 4; o.vy = 4; o.vr = -9; }
          break;
        case 'awan':
          if (o.f === 'diam') { if (jauh < 2.6 && jauh > -2) { o.f = 'jalan'; o.t = 0; this.ev.push({ e: 'goyang', o }); } break; }
          o.x += Math.max(-2.4, Math.min(2.4, (sx + 0.1 - o.x) * 4)) * dt;
          if (Math.abs(o.x - sx) < 0.8) o.mendung += dt;
          if (o.f === 'jalan' && o.mendung > 1.15) { o.f = 'hujan'; o.t = 0; this.ev.push({ e: 'hujan', o }); }
          if (o.f === 'hujan' && o.t > 0.7) {
            if (!this.tahanAir && Math.abs(o.x - sx) < 0.9) this.lukai('awan', sx, sy + 2);
            if (o.t > 1.1) { o.f = 'terbang'; o.t = 0; o.vx = -2.5; o.vy = 1.2; }
          }
          break;
        case 'genangan': case 'got':
          if (Math.abs(jauh) < (LEBAR[o.k] ?? 0.6) && sy <= 0.02 && !(this.tahanAir && o.k === 'genangan') && this.lukai(o.k, sx, 0.2)) {
            o.f = 'selesai'; o.t = 0;
            if (!this.selesai && o.k === 'got') { this.vy = 4.2; this.y = 0.03; } // memanjat keluar sambil ngomel
          }
          break;
        case 'bakso':
          if (o.f === 'diam' && this.mode === 'jalan' && jauh < 0.75 && jauh > -0.4 && sy < 0.3 && this.sakit <= 0) {
            o.f = 'jalan'; o.t = 0; this.mode = 'cinta'; this.cinta = 0; this.tahan = 0; this.dorong = 0; this.ev.push({ e: 'cinta', o });
          } else if (o.f === 'jalan') {
            this.cinta += dt;
            if (this.cinta > 3) { this.kebal = 0; this.mode = 'jalan'; o.f = 'selesai'; o.t = 0; this.lukai('bakso', sx, 1.6); }
          }
          break;
      }
    }
    if (this.objs.length > 60) this.objs = this.objs.filter((o) => o.x > sx - 12 && !(o.f === 'selesai' && o.t > 3 && o.k !== 'bakso' && o.k !== 'got' && o.k !== 'genangan'));
  }

  private terbangkan(o: Obj, dt: number): void {
    const a = this.apes;
    if (o.balik && a && !a.tamat) {
      const d = Math.hypot(a.x - o.x, a.y - o.y) || 1;
      o.vx = ((a.x - o.x) / d) * 10; o.vy = ((a.y - o.y) / d) * 10;
      if (d < 0.8) { o.f = 'pecah'; o.t = 0; this.ev.push({ e: 'hancur', o }); this.pukulApes(); return; }
    } else if (o.k !== 'awan') o.vy -= G * dt;
    o.x += o.vx * dt; o.y += o.vy * dt; o.rot += o.vr * dt;
    if (o.y < 0.2 && o.k !== 'awan' && o.vy < 0) {
      o.y = 0.2;
      if (o.k === 'pot' || o.k === 'durian') { o.f = 'pecah'; o.t = 0; this.ev.push({ e: 'hancur', o }); return; }
      o.vy *= -0.55; o.vx *= 0.8;
    }
    if (o.t > 4) o.f = 'selesai';
  }

  private jalankanApes(dt: number): void {
    const a = this.apes!;
    a.t -= dt; a.kena = Math.max(0, a.kena - dt);
    if (a.tamat) { a.y -= 5 * dt; return; }
    const tx = this.x + 1.9 + Math.sin(this.t * 0.8) * 0.9, ty = 6.5 + Math.sin(this.t * 1.7) * 0.35;
    a.x += (tx - a.x) * Math.min(1, dt * 2.6); a.y += (ty - a.y) * Math.min(1, dt * 1.8);
    if (this.t - dt < 0.6 && this.t >= 0.6) this.ev.push({ e: 'apesDatang' });
    if (a.t > 0 || a.kena > 0) return;
    const ganas = 5 - a.hp;
    const pola: Haz[][] = [['pot'], ['pot', 'bola'], ['pot', 'pisang', 'durian'], ['durian', 'bola', 'pot'], ['pot', 'durian', 'pisang', 'bola']];
    const k = pola[ganas][a.n % pola[ganas].length];
    a.n++; a.t = 2.75 - ganas * 0.2;
    const o = this.tambah({ k, x: a.x, y: a.y - 0.9 });
    o.lempar = true;
    if (k === 'pot' || k === 'durian') {
      o.f = 'jatuh'; o.vy = 2.4; o.vr = 2;
      const tj = (o.vy + Math.sqrt(o.vy * o.vy + 2 * G * (o.y - TINGGI))) / G; // dilempar supaya jatuh di kepala Suci
      o.vx = (this.x + this.speed * tj - o.x) / tj;
    } else if (k === 'bola') { o.f = 'jalan'; o.x = Math.max(o.x, this.x + 3.2); }
    else { const tj = Math.sqrt((2 * o.y) / G); o.vx = (this.x + this.speed * tj + 1.9 - o.x) / tj; }
    this.ev.push({ e: 'apesLempar', k });
  }

  private pukulApes(): void {
    const a = this.apes!;
    a.hp--; a.kena = 1; a.t = Math.max(a.t, 1.5);
    this.ev.push({ e: 'apesKena', hp: a.hp });
    if (a.hp > 0) return;
    a.tamat = true; this.len = this.x + 9;
    for (const o of this.objs) if (o.lempar && Sim.bahaya(o)) { o.f = 'terbang'; o.balik = false; o.vy = 4; o.vx = 3; o.t = 0; }
    this.ev.push({ e: 'apesTamat' });
  }

  /** Nilai akhir: sampai, tanpa lecet, pahala cukup (MEPET ikut dihitung). */
  nilai(): [boolean, boolean, boolean] {
    const sampai = this.mode === 'menang';
    const cukup = this.total === 0 ? this.lecet <= 1 : this.pahala + this.mepet >= Math.ceil(this.total * 0.8);
    return [sampai, sampai && this.lecet === 0, sampai && cukup];
  }
}
