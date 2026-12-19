// Panggung boneka kertas: kamera, lampu, bahan kertas yang bisa melipat berdiri (pop-up), bingkai, tirai.
// Author : Zainul - Engineer PT. Elmecon Multikencana
import {
  AmbientLight, BufferAttribute, BufferGeometry, CanvasTexture, Color, DirectionalLight, DoubleSide, Float32BufferAttribute, Group, Mesh,
  MeshDepthMaterial, MeshLambertMaterial, NoToneMapping, PCFShadowMap, PerspectiveCamera, PlaneGeometry, Raycaster, RepeatWrapping, Scene,
  Shape, ShapeGeometry, SRGBColorSpace, Texture, TextureLoader, Vector2, Vector3, WebGLRenderer, type Object3D, type Material,
} from 'three';
import { ATLAS, PX, SHEET } from './atlas';

export const TINTA = 0x221a4a;
const JARAK = 15; // kamera ke bidang main (meter)

/** Nilai bersama semua bahan kertas. */
export const U = { uT: { value: 0 }, uCam: { value: 0 }, uHalf: { value: 3 }, uJarak: { value: JARAK }, uBuka: { value: 1 }, uTiup: { value: 0 } };

const LIPAT = /* glsl */ `
attribute vec4 aEngsel; // engsel xyz; w = acak 0..1, negatif = digantung dari atas
uniform float uT, uCam, uHalf, uJarak, uBuka, uTiup;
float tegak(){
  float tepi = uCam + (uHalf * (1.0 - aEngsel.z / uJarak) + 0.35) * uBuka;
  float q = clamp((tepi - aEngsel.x) / 1.7 - fract(abs(aEngsel.w)) * 0.25, 0.0, 1.0) - 1.0;
  return 1.0 + 2.6 * q * q * q + 1.6 * q * q;
}
vec3 lipat(vec3 p){
  float k = tegak();
  if (aEngsel.w < 0.0) { p.y += (1.0 - k) * 7.0; p.x += sin(uT * 1.1 + aEngsel.x * 3.0) * 0.035 * (aEngsel.y - p.y) * (1.0 + uTiup * 3.0); return p; }
  vec3 d = p - aEngsel.xyz; float a = (1.0 - k) * 1.5;
  return aEngsel.xyz + vec3(d.x + sin(uT * 1.4 + aEngsel.x * 1.7) * d.y * d.y * (0.0012 + 0.004 * uTiup), d.y * cos(a), d.z - d.y * sin(a));
}
vec3 lipatArah(vec3 n){ if (aEngsel.w < 0.0) return n; float a = (1.0 - tegak()) * 1.5; return vec3(n.x, n.z * sin(a), n.z * cos(a)); }
`;
// tepi guntingan putih bersih + serat kertas tipis
const SERAT = /* glsl */ `#include <map_fragment>
#ifdef USE_MAP
  diffuseColor.rgb = mix(vec3(1.0, 0.985, 0.94), diffuseColor.rgb, smoothstep(0.55, 0.98, diffuseColor.a));
  { vec2 q = floor(vMapUv * vec2(1400.0, 900.0)); diffuseColor.rgb *= 0.965 + 0.06 * fract(sin(dot(q, vec2(12.99, 78.23))) * 43758.5); }
#endif`;

function pasangLipat(m: Material): void {
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\n${LIPAT}`)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed = lipat(transformed);')
      .replace('#include <defaultnormal_vertex>', 'objectNormal = lipatArah(objectNormal);\n#include <defaultnormal_vertex>');
    sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', SERAT);
  };
  m.customProgramCacheKey = () => 'lipat' + m.type;
}
function pasangSerat(m: Material): void {
  m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', SERAT); };
  m.customProgramCacheKey = () => 'serat';
}

const opsi = (map: Texture) => ({ map, alphaTest: 0.5, alphaToCoverage: true, side: DoubleSide });
let bahan: MeshLambertMaterial[] = [];
let bahanLipat: MeshLambertMaterial[] = [];
let bahanBayang: MeshDepthMaterial[] = [];
const geo = new Map<string, BufferGeometry>();

export async function muat(maju: (n: number) => void): Promise<void> {
  const l = new TextureLoader();
  let n = 0;
  const tex = await Promise.all(['boneka', 'latar'].map(async (f) => {
    const t = await l.loadAsync(`./${f}.webp`);
    t.colorSpace = SRGBColorSpace; t.anisotropy = 4; maju(++n / 2);
    return t;
  }));
  bahan = tex.map((t) => { const m = new MeshLambertMaterial(opsi(t)); pasangSerat(m); return m; });
  bahanLipat = tex.map((t) => { const m = new MeshLambertMaterial(opsi(t)); pasangLipat(m); return m; });
  bahanBayang = tex.map((t) => { const m = new MeshDepthMaterial({ map: t, alphaTest: 0.5, side: DoubleSide }); pasangLipat(m); return m; });
}

function kotak(key: string): { sheet: number; x0: number; x1: number; y0: number; y1: number; u0: number; u1: number; v0: number; v1: number } {
  const a = ATLAS[key];
  if (!a) throw new Error(`gambar tidak ada: ${key}`);
  const [s, x, y, w, h, px, py] = a; const k = 1 / PX[s]; const [W, H] = SHEET[s];
  return { sheet: s, x0: -px * k, x1: (w - px) * k, y0: -(h - py) * k, y1: py * k, u0: x / W, u1: (x + w) / W, v0: 1 - (y + h) / H, v1: 1 - y / H };
}
/** Ukuran gambar dalam meter. */
export const ukuran = (key: string): [number, number] => { const b = kotak(key); return [b.x1 - b.x0, b.y1 - b.y0]; };

/** Satu potongan kertas, titik (0,0) di sumbunya. */
export function potong(key: string, bayangan = true): Mesh {
  let g = geo.get(key);
  const b = kotak(key);
  if (!g) {
    g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute([b.x0, b.y0, 0, b.x1, b.y0, 0, b.x1, b.y1, 0, b.x0, b.y1, 0], 3));
    g.setAttribute('normal', new Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3));
    g.setAttribute('uv', new Float32BufferAttribute([b.u0, b.v0, b.u1, b.v0, b.u1, b.v1, b.u0, b.v1], 2));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    geo.set(key, g);
  }
  const m = new Mesh(g, bahan[b.sheet]);
  m.castShadow = bayangan; m.receiveShadow = true;
  return m;
}
export function gantiGambar(m: Mesh, key: string): void { if (m.userData.key === key) return; const c = potong(key); m.geometry = c.geometry; m.material = c.material; m.userData.key = key; }

/** Pengumpul latar: ratusan potongan jadi dua mesh saja (satu per lembar gambar). */
export class Rakitan {
  private d = [0, 1].map(() => ({ p: [] as number[], n: [] as number[], t: [] as number[], e: [] as number[], i: [] as number[] }));
  taruh(key: string, x: number, y: number, z: number, o: { s?: number; balik?: boolean; gantung?: boolean; miring?: number } = {}): void {
    const b = kotak(key), s = o.s ?? 1, d = this.d[b.sheet], n = d.p.length / 3, f = o.balik ? -1 : 1;
    const c = Math.cos(o.miring ?? 0), q = Math.sin(o.miring ?? 0);
    const w = ((Math.abs(Math.sin(x * 12.9 + z * 78.2)) * 43758.5) % 1) * 0.98 + 0.01;
    for (const [vx, vy, u, v] of [[b.x0, b.y0, b.u0, b.v0], [b.x1, b.y0, b.u1, b.v0], [b.x1, b.y1, b.u1, b.v1], [b.x0, b.y1, b.u0, b.v1]]) {
      const lx = vx * s * f, ly = vy * s;
      d.p.push(x + lx * c - ly * q, y + lx * q + ly * c, z); d.n.push(0, 0, 1); d.t.push(u, v); d.e.push(x, o.gantung ? 14 : y, z, o.gantung ? -w : w);
    }
    d.i.push(n, n + 1, n + 2, n, n + 2, n + 3);
  }
  jadi(): Group {
    const g = new Group();
    this.d.forEach((d, s) => {
      if (!d.i.length) return;
      const b = new BufferGeometry();
      b.setAttribute('position', new Float32BufferAttribute(d.p, 3)); b.setAttribute('normal', new Float32BufferAttribute(d.n, 3));
      b.setAttribute('uv', new Float32BufferAttribute(d.t, 2)); b.setAttribute('aEngsel', new Float32BufferAttribute(d.e, 4)); b.setIndex(d.i);
      const m = new Mesh(b, bahanLipat[s]);
      m.customDepthMaterial = bahanBayang[s]; m.castShadow = m.receiveShadow = true; m.frustumCulled = false;
      g.add(m);
    });
    return g;
  }
}
export function buang(o: Object3D): void { o.removeFromParent(); o.traverse((c) => { if (c instanceof Mesh && c.userData.sekali !== false && ![...geo.values()].includes(c.geometry)) c.geometry.dispose(); }); }

// ---------- gambar di kanvas: lantai, langit, kertas bermotif ----------
export interface Suasana { langit: [string, string, string]; jalan: string; garis: string; tepi: string; tanah: string; titik: string; lampu: number; kuat: number; redup: number; teduh: number }
export const SUASANA: Suasana[] = [
  { langit: ['#FFE39A', '#FFD05E', '#F08BB4'], jalan: '#E9C9A0', garis: '#C99C6A', tepi: '#FFF6DF', tanah: '#79C267', titik: '#4E9E4B', lampu: 0xfff4e0, kuat: 2.5, redup: 0xd8d4f8, teduh: 1.7 },
  { langit: ['#8FE3EA', '#5CCBE0', '#FFF2B0'], jalan: '#D9D2C4', garis: '#A79E90', tepi: '#F0338A', tanah: '#F3B64C', titik: '#DB8A22', lampu: 0xfff8ea, kuat: 2.55, redup: 0xd2dafa, teduh: 1.7 },
  { langit: ['#FF9E7A', '#F8746F', '#FFD98A'], jalan: '#8D86B4', garis: '#FFD21E', tepi: '#FFF6DF', tanah: '#5E57A0', titik: '#453F82', lampu: 0xffe6c8, kuat: 2.5, redup: 0xd8c8ff, teduh: 1.7 },
  { langit: ['#6C5BB8', '#54459F', '#E86A9A'], jalan: '#6D659E', garis: '#E8E4FF', tepi: '#F0338A', tanah: '#3D3575', titik: '#2B2458', lampu: 0xfff0ff, kuat: 2.35, redup: 0xc8bcff, teduh: 1.7 },
];
function kanvas(w: number, h: number, gambar: (c: CanvasRenderingContext2D) => void, ulang = false): CanvasTexture {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; gambar(cv.getContext('2d')!);
  const t = new CanvasTexture(cv); t.colorSpace = SRGBColorSpace; t.anisotropy = 8;
  if (ulang) t.wrapS = t.wrapT = RepeatWrapping;
  return t;
}
function raster(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, warna: string, s: number, besar: (u: number, v: number) => number): void {
  c.fillStyle = warna;
  for (let j = 0; j * s * 0.5 < h; j++) for (let i = 0; i * s < w + s; i++) {
    const px = i * s + (j % 2 ? s / 2 : 0), py = j * s * 0.5, r = besar(px / w, py / h) * s * 0.42;
    if (r > 0.4) { c.beginPath(); c.arc(x + px, y + py, r, 0, 7); c.fill(); }
  }
}
const gambarLangit = (s: Suasana) => kanvas(1024, 768, (c) => {
  c.fillStyle = s.langit[0]; c.fillRect(0, 0, 1024, 768);
  c.fillStyle = s.langit[1]; // sinar matahari ala bungkus mainan
  for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2; c.beginPath(); c.moveTo(512, 560); c.arc(512, 560, 1300, a, a + Math.PI / 18); c.fill(); }
  raster(c, 0, 330, 1024, 438, s.langit[2], 17, (_, v) => Math.min(1.45, v * 2.1));
});
const gambarLantai = (s: Suasana) => kanvas(512, 1024, (c) => { // atas kanvas = jauh, bawah = dekat penonton; 4 m x 11 m
  const m = (z: number) => 1024 * ((z + 9.6) / 11);
  c.fillStyle = s.tanah; c.fillRect(0, 0, 512, 1024);
  raster(c, 0, 0, 512, m(-1.5), s.titik, 32, (u, v) => 0.35 + 0.35 * Math.sin(u * 6.283) * Math.sin(v * 12));
  c.fillStyle = s.jalan; c.fillRect(0, m(-1.45), 512, m(1.4) - m(-1.45));
  c.strokeStyle = s.garis; c.lineWidth = 5;
  for (let k = 0; k < 4; k++) { const y = m(-1.2 + k * 0.62); c.beginPath(); c.moveTo(0, y); c.lineTo(512, y); c.stroke(); for (let i = 0; i < 4; i++) { const x = i * 128 + (k % 2) * 64; c.beginPath(); c.moveTo(x + 20, y); c.lineTo(x, y + 62 * 0.93); c.stroke(); } }
  c.fillStyle = s.tepi; c.fillRect(0, m(-1.62), 512, m(-1.36) - m(-1.62)); c.fillRect(0, m(1.18), 512, 40);
  c.fillStyle = '#221A4A'; for (let i = 0; i < 4; i++) c.fillRect(i * 128, m(-1.62), 64, m(-1.36) - m(-1.62));
  c.fillRect(0, m(-1.36), 512, 6); c.fillRect(0, m(-1.66), 512, 6);
}, true);
const motif = (dasar: string, titik: string, s = 32, besar = 0.6) => kanvas(128, 128, (c) => { c.fillStyle = dasar; c.fillRect(0, 0, 128, 128); raster(c, 0, 0, 128, 128, titik, s, () => besar); }, true);

// ---------- panggung ----------
export class Panggung {
  readonly r: WebGLRenderer; readonly scene = new Scene(); readonly cam = new PerspectiveCamera(40, 1, 1, 60);
  readonly bingkai = new Group(); readonly dunia = new Group();
  readonly matahari = new DirectionalLight(0xffffff, 2); readonly teduh = new AmbientLight(0xffffff, 1.5);
  half = 2.8; atas = 9.5; bawah = -2.6; potret = true;
  /** 0 = tirai tertutup, 1 = terbuka */ buka = 0; private bukaLama = -1;
  trauma = 0; dorong = 0; x = 0; geserY = 0;
  private langit: Mesh; private lantai: Mesh; private bibir: Mesh; private tirai: Mesh[] = []; private hiasan = new Group(); private poni = new Group(); private dpr = 2;
  private readonly ray = new Raycaster(); private suasana = -1;

  constructor(readonly kanvas: HTMLCanvasElement) {
    this.r = new WebGLRenderer({ canvas: kanvas, antialias: true, powerPreference: 'high-performance' });
    this.r.toneMapping = NoToneMapping; this.r.shadowMap.enabled = true; this.r.shadowMap.type = PCFShadowMap;
    this.r.setClearColor(TINTA);
    const s = this.matahari; s.castShadow = true; s.shadow.mapSize.set(1024, 1024); s.shadow.bias = -0.0012; s.shadow.normalBias = 0.012; s.shadow.radius = 2.4;
    s.shadow.camera.near = 1; s.shadow.camera.far = 46;
    this.langit = new Mesh(new PlaneGeometry(40, 24), new MeshLambertMaterial()); this.langit.receiveShadow = true;
    this.lantai = new Mesh(new PlaneGeometry(44, 11).rotateX(-Math.PI / 2), new MeshLambertMaterial()); this.lantai.receiveShadow = true;
    this.bibir = new Mesh(new PlaneGeometry(44, 0.5), new MeshLambertMaterial({ map: kanvas2Gelombang() })); this.bibir.position.set(0, -0.25, 1.4);
    this.scene.add(this.teduh, s, s.target, this.langit, this.lantai, this.bibir, this.bingkai, this.dunia);
    this.bingkai.add(this.hiasan, this.poni);
    const kain = new MeshLambertMaterial({ color: 0xd9202c, side: DoubleSide, map: motif('#ffffff', '#f3b9c0', 32, 0.5) });
    for (let i = 0; i < 2; i++) {
      const g = new PlaneGeometry(1, 1, 72, 1), m = new Mesh(g, kain); m.receiveShadow = true; m.frustumCulled = false;
      this.tirai.push(m); this.bingkai.add(m);
    }
    this.setSuasana(0);
  }

  setSuasana(n: number): void {
    if (n === this.suasana) return;
    this.suasana = n; const s = SUASANA[n];
    for (const [m, t] of [[this.langit, gambarLangit(s)], [this.lantai, gambarLantai(s)]] as [Mesh, CanvasTexture][]) { const b = m.material as MeshLambertMaterial; b.map?.dispose(); b.map = t; b.needsUpdate = true; }
    (this.lantai.material as MeshLambertMaterial).map!.repeat.set(11, 1);
    this.matahari.color = new Color(s.lampu); this.matahari.intensity = s.kuat; this.teduh.color = new Color(s.redup); this.teduh.intensity = s.teduh;
  }

  atur(): void {
    const w = this.kanvas.clientWidth || innerWidth, h = this.kanvas.clientHeight || innerHeight, a = w / h;
    this.dpr = Math.min(this.dprMaks, devicePixelRatio || 1);
    this.r.setPixelRatio(this.dpr); this.r.setSize(w, h, false);
    this.potret = a < 0.85;
    const tanah = this.potret ? Math.min(0.3, Math.max(0.205, 160 / h)) : Math.max(0.17, Math.min(0.24, 70 / h)); // bagian bawah untuk papan napas
    const H = Math.max(5.6 / a, 7.9 / (1 - tanah)); // tinggi panggung yang terlihat di bidang main
    this.half = (H * a) / 2; this.bawah = -H * tanah; this.atas = H * (1 - tanah);
    this.cam.aspect = a; this.cam.fov = (2 * Math.atan(H / 2 / JARAK) * 180) / Math.PI; this.cam.updateProjectionMatrix();
    U.uHalf.value = this.half;
    const k = this.matahari.shadow.camera, lebar = this.half + 2.6;
    k.left = -lebar; k.right = lebar; k.top = 11; k.bottom = -6; k.updateProjectionMatrix();
    this.hias(); this.bukaLama = -1;
  }
  dprMaks = 2; private hemat = false; private genap = false;

  /** Bingkai teater: renda kertas berlapis di bawah dan atas, selebar layar. */
  private hias(): void {
    for (const c of [...this.hiasan.children, ...this.poni.children]) buang(c);
    const L = this.half * 1.15 + 1;
    const lapis = (warna: string, titik: string, y: number, z: number, gel: number, amp: number, arah: 1 | -1, s = 32) => {
      const sh = new Shape(); const n = Math.ceil((L * 2) / gel); const x0 = (-n * gel) / 2;
      sh.moveTo(x0, y - arah * 9); sh.lineTo(x0, y);
      for (let i = 0; i < n; i++) sh.absarc(x0 + gel * (i + 0.5), y, gel / 2, Math.PI, 0, arah > 0);
      sh.lineTo(x0 + n * gel, y - arah * 9); sh.closePath();
      const g = new ShapeGeometry(sh, 10); const p = g.attributes.position as BufferAttribute;
      for (let i = 0; i < p.count; i++) { const dy = p.getY(i) - y; if (dy * arah > 0) p.setY(i, y + dy * amp); }
      const t = motif(warna, titik, s); t.repeat.set(1.4, 1.4);
      const m = new Mesh(g, new MeshLambertMaterial({ map: t, side: DoubleSide })); m.position.z = z; m.receiveShadow = arah > 0; (arah > 0 ? this.hiasan : this.poni).add(m);
    };
    const y = -0.2;
    lapis('#FFF6DF', '#F3DFB4', y, 1.5, 0.62, 0.55, 1);
    lapis('#12A08D', '#0B7F70', y - 0.2, 1.62, 0.62, 0.55, 1);
    lapis('#F0338A', '#D41E72', y - 0.42, 1.74, 0.62, 0.55, 1);
    const atas = this.tengah + (this.atas - this.tengah) * ((JARAK - 1.7) / JARAK); // tepi atas layar pada kedalaman bingkai
    lapis('#FFD21E', '#F0AF00', atas - 0.42, 1.55, 0.7, 0.8, -1);
    lapis('#E8312F', '#C81E22', atas - 0.2, 1.7, 0.7, 0.7, -1);
  }
  /** Dunia malam tidak memakai matahari kertas. */
  get surya(): boolean { return this.suasana !== 3; }
  private get tengah(): number { return (this.atas + this.bawah) / 2; }

  private aturTirai(): void {
    if (Math.abs(this.buka - this.bukaLama) < 1e-4) return;
    this.bukaLama = this.buka;
    const b = this.buka, luar = this.half * 0.94 + 0.25, W = (luar + 0.12) * (1 - b) + (this.potret ? 0.34 : 1.15) * b, A = 0.05 + 0.13 * b, atas = this.atas + 1, bawah = -0.35;
    this.tirai.forEach((m, s) => {
      const p = m.geometry.attributes.position as BufferAttribute, n = 73, d = s ? -1 : 1;
      for (let j = 0; j < 2; j++) for (let i = 0; i < n; i++) {
        const u = i / 72, k = j * n + i, serong = j === 1 ? 1 + 0.06 * Math.sin(u * 20) : 1;
        p.setXYZ(k, d * (-luar + u * W * (j === 1 ? 1.04 : 1)), j === 0 ? atas : bawah, 1.32 + Math.sin(u * Math.PI * 2 * 9) * A * serong);
      }
      p.needsUpdate = true; m.geometry.computeVertexNormals();
    });
  }

  gambar(dt: number, waktu: number): void {
    U.uT.value = waktu; U.uCam.value = this.x; U.uTiup.value = Math.max(0, U.uTiup.value - dt * 1.8);
    this.trauma = Math.max(0, this.trauma - dt * 1.9); this.dorong = Math.max(0, this.dorong - dt * 5);
    const t2 = this.trauma * this.trauma, g = (n: number) => Math.sin(waktu * 47 * n + n * 9) * 0.5 + Math.sin(waktu * 83 * n) * 0.5;
    const cy = this.tengah;
    this.cam.position.set(this.x + g(1) * t2 * 0.34, cy + this.geserY + g(1.3) * t2 * 0.3, JARAK - this.dorong * 0.5);
    this.cam.rotation.set(0, 0, g(0.7) * t2 * 0.025);
    this.poni.position.y = this.geserY; this.bingkai.position.x = this.langit.position.x = this.x; this.langit.position.y = 4.4; this.langit.position.z = -9.5;
    this.lantai.position.set(this.x, 0, -4.1); this.bibir.position.x = this.x;
    (this.lantai.material as MeshLambertMaterial).map!.offset.x = this.x / 4; (this.bibir.material as MeshLambertMaterial).map!.offset.x = this.x / 4;
    this.matahari.target.position.set(this.x, 2.5, -2); this.matahari.position.set(this.x - 6, 15.5, 15);
    this.aturTirai();
    if (this.hemat) { this.genap = !this.genap; this.r.shadowMap.needsUpdate = this.genap; } // HP lambat: bayangan 30 kali per detik
    this.r.render(this.scene, this.cam);
  }

  /** Titik layar (piksel CSS) ke meter di bidang main. */
  keDunia(px: number, py: number): [number, number] {
    const b = this.kanvas.getBoundingClientRect();
    this.ray.setFromCamera(new Vector2(((px - b.left) / b.width) * 2 - 1, -((py - b.top) / b.height) * 2 + 1), this.cam);
    const o = this.ray.ray.origin, d = this.ray.ray.direction, t = -o.z / d.z;
    return [o.x + d.x * t, o.y + d.y * t];
  }
  keLayar(x: number, y: number, z = 0): [number, number] {
    const v = new Vector3(x, y, z).project(this.cam), b = this.kanvas.getBoundingClientRect();
    return [((v.x + 1) / 2) * b.width, ((1 - v.y) / 2) * b.height];
  }
  /** HP lambat? Turunkan ketajaman, bukan kelancaran. */
  ringankan(): void {
    if (!this.hemat) { this.hemat = true; this.r.shadowMap.autoUpdate = false; }
    if (this.dpr > 1) { this.dprMaks = Math.max(1, this.dpr - 0.35); this.atur(); }
  }
}

function kanvas2Gelombang(): CanvasTexture { // sisi kardus bergelombang
  const t = kanvas(256, 64, (c) => { c.fillStyle = '#C69A62'; c.fillRect(0, 0, 256, 64); c.strokeStyle = '#8F6638'; c.lineWidth = 4; c.beginPath(); for (let x = 0; x <= 256; x += 2) c.lineTo(x, 32 + Math.sin((x / 16) * Math.PI) * 16); c.stroke(); c.fillStyle = '#E2BE8A'; c.fillRect(0, 0, 256, 9); c.fillRect(0, 55, 256, 9); }, true);
  t.repeat.set(22, 1); return t;
}
