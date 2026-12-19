// Serpihan kertas, hembusan angin, bintang benturan, dan tulisan komik yang meletup.
// Author : Zainul - Engineer PT. Elmecon Multikencana
import { Color, DoubleSide, InstancedMesh, MeshLambertMaterial, Object3D, PlaneGeometry, type Mesh, type Scene } from 'three';
import { potong, type Panggung } from './stage';

interface Serpih { x: number; y: number; z: number; vx: number; vy: number; vz: number; r: number; vr: number; a: number; s: number; t: number; u: number; berat: number }
const MAKS = 170;
const acak = (a: number, b: number) => a + Math.random() * (b - a);
export const WARNA = {
  pesta: [0xf0338a, 0xffd21e, 0x1ba7e0, 0x3daa4b, 0xff8a1f, 0xfffdf6], pot: [0xff8a1f, 0xff8a1f, 0xd96a10, 0x3daa4b, 0xf0338a], durian: [0xa6b832, 0xd3dd5e, 0xffe89a],
  daun: [0x3daa4b, 0x9bc25b, 0xfffdf6], emas: [0xffd21e, 0xfff3a8, 0xff8a1f], air: [0x1ba7e0, 0x8fd8f5, 0xfffdf6], abu: [0x8a86a8, 0xb7b3cf, 0x54506e], kuning: [0xffd21e, 0xffe97a], kayu: [0x2a2a3c, 0x54506e, 0xfffdf6],
} as const;

export class Efek {
  private readonly im: InstancedMesh; private readonly d = new Object3D(); private readonly p: Serpih[] = []; private n = 0;
  private readonly angin: { m: Mesh; t: number; x: number; y: number; dx: number; dy: number; tunda: number }[] = [];
  private readonly bintang: { m: Mesh; t: number }[] = [];
  private readonly P: Panggung; private readonly lapis: HTMLElement;

  constructor(P: Panggung, scene: Scene, lapis: HTMLElement) {
    this.P = P; this.lapis = lapis;
    this.im = new InstancedMesh(new PlaneGeometry(0.15, 0.1), new MeshLambertMaterial({ side: DoubleSide }), MAKS);
    this.im.frustumCulled = false; this.im.receiveShadow = true;
    for (let i = 0; i < MAKS; i++) { this.p.push({ x: 0, y: -99, z: 0, vx: 0, vy: 0, vz: 0, r: 0, vr: 0, a: 0, s: 0, t: 9, u: 1, berat: 5 }); this.im.setColorAt(i, new Color(0xffffff)); this.d.scale.setScalar(0); this.d.updateMatrix(); this.im.setMatrixAt(i, this.d.matrix); }
    scene.add(this.im);
    for (let i = 0; i < 9; i++) { const m = potong('angin', false); m.visible = false; scene.add(m); this.angin.push({ m, t: 9, x: 0, y: 0, dx: 1, dy: 0, tunda: 0 }); }
    for (let i = 0; i < 4; i++) { const m = potong('bintang_kena', false); m.visible = false; scene.add(m); this.bintang.push({ m, t: 9 }); }
  }

  sebar(x: number, y: number, warna: readonly number[], n: number, o: { v?: number; naik?: number; dx?: number; dy?: number; z?: number; s?: number; umur?: number; berat?: number; lebar?: number } = {}): void {
    const c = new Color();
    for (let i = 0; i < n; i++) {
      const k = this.n++ % MAKS, q = this.p[k], a = acak(0, 6.283), v = acak(0.3, 1) * (o.v ?? 3.2), l = o.lebar ?? 0.15;
      q.x = x + acak(-l, l); q.y = y + acak(-l, l); q.z = (o.z ?? 0.25) + acak(-0.15, 0.3);
      q.vx = Math.cos(a) * v + (o.dx ?? 0); q.vy = Math.sin(a) * v + (o.naik ?? 1.2) + (o.dy ?? 0); q.vz = acak(-0.6, 1);
      q.r = acak(0, 6); q.vr = acak(-11, 11); q.a = acak(0, 6); q.s = acak(0.7, 1.5) * (o.s ?? 1); q.t = 0; q.u = acak(0.7, 1.15) * (o.umur ?? 1); q.berat = o.berat ?? 5.5;
      this.im.setColorAt(k, c.setHex(warna[i % warna.length]));
    }
    this.im.instanceColor!.needsUpdate = true;
  }
  hembus(x: number, y: number, dx: number, dy: number): void {
    for (let i = 0; i < 3; i++) {
      const a = this.angin.reduce((m, q) => (q.t > m.t ? q : m)), s = (i - 1) * 0.5;
      a.t = 0; a.tunda = i * 0.035; a.dx = dx; a.dy = dy; a.x = x - dx * 0.75 - dy * s; a.y = y - dy * 0.75 + dx * s;
    }
    this.sebar(x - dx * 0.4, y - dy * 0.4, WARNA.daun, 7, { v: 1.2, naik: 0.2, dx: dx * 5, dy: dy * 5, umur: 0.7, s: 0.8, berat: 2, lebar: 0.5 });
  }
  /** Bintang benturan; z negatif = meletup di belakang tokoh supaya wajahnya tetap terlihat. */
  bentur(x: number, y: number, s = 1, z = 0.55): void { const b = this.bintang.reduce((m, q) => (q.t > m.t ? q : m)); b.t = 0; b.m.position.set(x, y, z); b.m.rotation.z = acak(-0.5, 0.5); b.m.userData.s = s; }

  /** Tulisan komik yang meletup di atas panggung. */
  kata(teks: string, x: number, y: number, kelas = ''): void {
    const [px, py] = this.P.keLayar(x, y), e = document.createElement('div'), w = this.lapis.clientWidth;
    e.className = `kata ${kelas}`; e.textContent = teks; e.style.top = `${Math.max(70, py)}px`; e.style.setProperty('--r', `${acak(-7, 7).toFixed(1)}deg`);
    this.lapis.append(e);
    let l = e.offsetWidth + 24; if (l > w) { e.style.fontSize = `${(parseFloat(getComputedStyle(e).fontSize) * w) / l}px`; l = w; } // jangan keluar layar
    e.style.left = `${Math.max(l / 2, Math.min(w - l / 2, px))}px`; setTimeout(() => e.remove(), 950);
  }

  gerak(dt: number): void {
    for (let i = 0; i < MAKS; i++) {
      const q = this.p[i]; if (q.t > q.u && q.s === 0) continue;
      q.t += dt; q.vy -= q.berat * dt; const hambat = Math.exp(-1.7 * dt); q.vx *= hambat; q.vy *= hambat; q.vz *= hambat;
      q.x += q.vx * dt + Math.sin(q.t * 9 + q.a) * 0.4 * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.r += q.vr * dt;
      if (q.y < 0.03) { q.y = 0.03; q.vy = 0; q.vx *= 0.8; q.vr *= 0.7; }
      const s = q.t > q.u ? 0 : q.s * Math.min(1, (q.u - q.t) * 5);
      this.d.position.set(q.x, q.y, Math.min(1.25, q.z)); this.d.rotation.set(q.r, q.a + q.r * 0.6, q.a); this.d.scale.setScalar(s); this.d.updateMatrix(); this.im.setMatrixAt(i, this.d.matrix);
      if (q.t > q.u) q.s = 0;
    }
    this.im.instanceMatrix.needsUpdate = true;
    for (const a of this.angin) {
      if (a.t > 0.5) { a.m.visible = false; continue; }
      a.t += dt; const t = (a.t - a.tunda) / 0.34; a.m.visible = t > 0 && t < 1; if (!a.m.visible) continue;
      const e = 1 - (1 - t) ** 3, kiri = a.dx < -0.2;
      a.m.position.set(a.x + a.dx * e * 1.9, a.y + a.dy * e * 1.9, 0.6); a.m.rotation.z = Math.atan2(a.dy, a.dx); a.m.scale.set(Math.sin(Math.min(1, t * 1.15) * Math.PI) * 1.1 + 0.05, (kiri ? -1 : 1) * (0.5 + 0.35 * Math.sin(t * Math.PI)), 1);
    }
    for (const b of this.bintang) { if (b.t > 0.4) { b.m.visible = false; continue; } b.t += dt; b.m.visible = b.t < 0.3; const t = b.t / 0.3; b.m.scale.setScalar((b.m.userData.s ?? 1) * (0.5 + 0.95 * (1 - (1 - t) ** 4))); }
  }
}
