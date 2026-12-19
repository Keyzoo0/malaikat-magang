// Semua suara dibuat langsung di browser (tanpa berkas audio): orkes suling, ukulele, bas, dan ketipung.
// Author : Zainul - Engineer PT. Elmecon Multikencana
type Gel = OscillatorType;
const NADA = 261.63, MUSIK = 0.2, EFEK = 1.9; // hasil ukur tools/suara.mjs: efek harus lebih keras dari musik
const KERAS: Record<string, number> = { piano: 0.45, byur: 0.55, hujan: 0.45, tiup: 0.7, mepet: 1.7, goyang: 1.6, pahala: 1.2, mendarat: 1.3 };
const hz = (semi: number) => NADA * 2 ** (semi / 12);

// 16 nada per baris (dua birama), '.' = diam, '-' = ditahan
const LAGU = [
  [7, '.', 9, 7, 4, '.', 7, '.', 9, '.', 7, 4, 2, '-', '.', '.'],
  [5, '.', 5, 7, 9, '.', 12, '.', 11, '.', 9, 7, 7, '-', '.', '.'],
  [7, '.', 9, 7, 4, '.', 7, '.', 9, '.', 12, 9, 7, '.', 4, '.'],
  [5, '.', 9, '.', 7, '.', 5, 2, 0, '-', '.', '.', 0, '.', 2, 4],
  [12, '-', 11, 9, 7, '.', 4, '.', 5, '.', 7, 9, 9, '-', '.', '.'],
  [12, '-', 14, 12, 9, '.', 7, '.', 5, '.', 4, 5, 7, '-', '.', '.'],
  [7, '.', 9, 7, 4, '.', 7, '.', 9, '.', 12, 9, 7, '.', 4, '.'],
  [5, '.', 9, '.', 7, '.', 5, 2, 0, '-', '.', '.', '.', '.', '.', '.'],
] as const;
const AKOR = [[0, 9], [5, 7], [0, 9], [5, 0], [9, 5], [5, 7], [0, 9], [7, 0]];
const MINOR: Record<number, number> = { 4: 3, 9: 8, 11: 10, 16: 15, 21: 20 };
const TAK = 'x..x..x...x.x.x.', DUT = '....x.x.x...x.xx';

export class Suara {
  private c: AudioContext | null = null; private musik!: GainNode; private efek!: GainNode; private bising!: AudioBuffer;
  private langkah = 0; private berikut = 0; private jam = 0; private dunia = 0; private ramai = 0.4; nyala = true;

  /** Harus dipanggil dari sentuhan pertama pemain (aturan browser). */
  bangun(): void {
    if (this.c) { if (this.c.state === 'suspended' && !document.hidden) void this.c.resume(); return; }
    const K = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!K) return;
    const c = (this.c = new K()), batas = c.createDynamicsCompressor(); batas.threshold.value = -14; batas.ratio.value = 5;
    const tutup = c.createDynamicsCompressor(); tutup.threshold.value = -5; tutup.ratio.value = 20; tutup.knee.value = 2; tutup.attack.value = 0.001; tutup.release.value = 0.08; batas.connect(tutup).connect(c.destination); // penjaga supaya tidak pecah
    this.musik = c.createGain(); this.musik.gain.value = this.nyala ? MUSIK : 0; this.musik.connect(batas);
    this.efek = c.createGain(); this.efek.gain.value = this.nyala ? EFEK : 0; this.efek.connect(batas);
    this.bising = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = this.bising.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.berikut = c.currentTime + 0.1; this.jam = window.setInterval(() => this.jadwal(), 45);
  }
  setNyala(b: boolean): void { this.nyala = b; if (!this.c) return; const t = this.c.currentTime; this.musik.gain.setTargetAtTime(b ? MUSIK : 0, t, 0.05); this.efek.gain.setTargetAtTime(b ? EFEK : 0, t, 0.02); }
  suasana(dunia: number, ramai: number): void { this.dunia = dunia; this.ramai = ramai; }
  tidur(b: boolean): void { if (!this.c) return; if (b) void this.c.suspend(); else void this.c.resume(); }
  /** Musik merunduk sebentar (kena benjol, gerak lambat). */
  redam(d = 0.5): void { if (!this.c || !this.nyala) return; const t = this.c.currentTime; this.musik.gain.cancelScheduledValues(t); this.musik.gain.setTargetAtTime(MUSIK * 0.25, t, 0.02); this.musik.gain.setTargetAtTime(MUSIK, t + d, 0.25); }

  private jadwal(): void {
    const c = this.c!; if (c.state !== 'running') return;
    if (this.berikut < c.currentTime - 0.3) this.berikut = c.currentTime + 0.05;
    const lama = 60 / [102, 112, 120, 134][this.dunia] / 4;
    while (this.berikut < c.currentTime + 0.14) { this.ketuk(this.langkah, this.berikut + (this.langkah % 2 ? lama * 0.12 : 0), lama); this.berikut += lama; this.langkah = (this.langkah + 1) % (LAGU.length * 32); }
  }
  private ketuk(n: number, t: number, l: number): void {
    const baris = Math.floor(n / 32), s = n % 32, b = s % 16, akor = AKOR[baris][s < 16 ? 0 : 1], minor = this.dunia === 3, m = (x: number) => (minor ? MINOR[x] ?? x : x), geser = [0, 2, -3, -1][this.dunia];
    if (s % 2 === 0) {
      const v = LAGU[baris][s / 2];
      if (typeof v === 'number') { const tahan = LAGU[baris][s / 2 + 1] === '-' ? 5.2 : LAGU[baris][s / 2 + 1] === '.' ? 3 : 1.8; this.suling(hz(m(v) + geser + 12), t, l * tahan); }
    }
    if (b % 4 === 2 || (b % 4 === 3 && this.ramai > 0.6)) for (const i of [0, minor ? 3 : 4, 7]) this.petik(hz(akor + i + geser), t + i * 0.004, 0.1);
    if (b % 8 === 0) this.bas(hz(akor + geser - 24), t, l * 3); else if (b === 6 || b === 14) this.bas(hz(akor + geser - 17), t, l * 1.6);
    if (this.ramai > 0.3) {
      if (DUT[b] === 'x') this.dut(t, b % 4 === 0 ? 1 : 0.6); if (TAK[b] === 'x') this.tak(t, 0.5);
      if (this.ramai > 0.6 && b % 2 === 1) this.desis(this.musik, t, 0.03, 7500, 0.16, 'highpass');
      if (baris % 4 === 3 && s > 25 && this.ramai > 0.6) this.dut(t, 0.8, 1.25);
    }
  }
  // ---------- alat musik ----------
  private nada(ke: AudioNode, jenis: Gel, f0: number, f1: number, t: number, d: number, v: number, serang = 0.004): OscillatorNode {
    const c = this.c!, o = c.createOscillator(), g = c.createGain(); o.type = jenis; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d * 0.85);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + serang); g.gain.setValueAtTime(v, t + serang + d * 0.14); g.gain.exponentialRampToValueAtTime(0.0012, t + d); o.connect(g).connect(ke); o.start(t); o.stop(t + d + 0.03); return o;
  }
  private desis(ke: AudioNode, t: number, d: number, f: number, v: number, jenis: BiquadFilterType = 'bandpass', f1 = f, q = 1): void {
    const c = this.c!, s = c.createBufferSource(), g = c.createGain(), w = c.createBiquadFilter(); s.buffer = this.bising; s.loop = true; w.type = jenis; w.Q.value = q; w.frequency.setValueAtTime(f, t); w.frequency.exponentialRampToValueAtTime(f1, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + Math.min(0.02, d / 4)); g.gain.setValueAtTime(v, t + d * 0.38); g.gain.exponentialRampToValueAtTime(0.001, t + d); s.connect(w).connect(g).connect(ke); s.start(t, Math.random()); s.stop(t + d + 0.03);
  }
  private suling(f: number, t: number, d: number): void {
    const c = this.c!, o = c.createOscillator(), h = c.createOscillator(), g = c.createGain(), v = c.createOscillator(), vg = c.createGain(), hg = c.createGain();
    o.type = 'sine'; h.type = 'triangle'; hg.gain.value = 0.22; for (const q of [o, h]) { q.frequency.setValueAtTime(f * 0.945, t); q.frequency.exponentialRampToValueAtTime(f, t + 0.05); }
    v.frequency.value = 5.6; vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(f * 0.011, t + 0.22); v.connect(vg); vg.connect(o.frequency); vg.connect(h.frequency);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.3, t + 0.03); g.gain.setValueAtTime(0.26, t + d * 0.7); g.gain.exponentialRampToValueAtTime(0.001, t + d + 0.06);
    o.connect(g); h.connect(hg).connect(g); g.connect(this.musik); for (const q of [o, h, v]) { q.start(t); q.stop(t + d + 0.1); } this.desis(this.musik, t, 0.06, f * 2, 0.07);
  }
  private petik(f: number, t: number, v: number): void { this.nada(this.musik, 'triangle', f, f * 0.998, t, 0.22, v * 1.5); this.nada(this.musik, 'sawtooth', f * 2, f * 2, t, 0.06, v * 0.22); }
  private bas(f: number, t: number, d: number): void { this.nada(this.musik, 'triangle', f * 0.9, f, t, d, 0.62, 0.012); this.nada(this.musik, 'sine', f * 2, f * 2, t, d * 0.5, 0.13, 0.01); }
  private dut(t: number, v: number, p = 1): void { this.nada(this.musik, 'sine', 92 * p, 168 * p, t, 0.2, 0.62 * v); this.desis(this.musik, t, 0.02, 420, 0.3 * v); }
  private tak(t: number, v: number): void { this.desis(this.musik, t, 0.045, 2100, 0.75 * v, 'bandpass', 1500, 2.2); this.nada(this.musik, 'sine', 760, 540, t, 0.04, 0.16 * v); }

  // ---------- efek ----------
  bunyi(n: string, kuat = 1): void {
    const c = this.c; if (!c || !this.nyala || c.state !== 'running') return;
    kuat *= KERAS[n] ?? 1;
    const t = c.currentTime + 0.002, e = this.efek, N = (j: Gel, a: number, b: number, w: number, d: number, v: number, s?: number) => this.nada(e, j, a, b, t + w, d, v * kuat, s), B = (w: number, d: number, f: number, v: number, f1 = f, j: BiquadFilterType = 'bandpass', q = 1) => this.desis(e, t + w, d, f, v * kuat, j, f1, q);
    switch (n) {
      case 'tiup': B(0, 0.3, 500, 0.75, 2600, 'bandpass', 0.8); B(0.02, 0.22, 3500, 0.18, 6000); break;
      case 'habis': for (let i = 0; i < 9; i++) N('sawtooth', 210 - i * 14, 150 - i * 11, i * 0.055, 0.06, 0.15); B(0, 0.5, 700, 0.2, 250); break;
      case 'goyang': for (let i = 0; i < 3; i++) N('square', 520 + i * 60, 640 + i * 60, i * 0.11, 0.05, 0.05); break;
      case 'putus': N('triangle', 1500, 500, 0, 0.09, 0.28); B(0, 0.03, 4000, 0.4); break;
      case 'pecah': B(0, 0.16, 1700, 0.8, 900); for (const [f, w] of [[2100, 0.01], [2750, 0.05], [1650, 0.09], [3200, 0.12]]) N('triangle', f, f * 0.97, w, 0.07, 0.13); break;
      case 'dug': N('sine', 190, 70, 0, 0.17, 0.75); B(0, 0.05, 600, 0.4); break;
      case 'piano': for (const s of [-24, -23, -18, -12, -7, -1, 4, 11]) N('triangle', hz(s), hz(s) * 0.995, Math.random() * 0.03, 1.5, 0.17); N('sine', 110, 38, 0, 0.45, 0.9); B(0, 0.35, 900, 0.8, 220); break;
      case 'meong': this.vokal([[720, 1180], [900, 1500], [520, 900]], 520, 760, 430, 0.42, 0.34 * kuat); break;
      case 'aduh': this.vokal([[820, 1250], [760, 1150], [420, 800]], 430, 520, 300, 0.36, 0.42 * kuat); break;
      case 'hap': this.vokal([[500, 900], [850, 1300], [900, 1350]], 380, 560, 640, 0.2, 0.3 * kuat); break;
      case 'licin': N('sine', 380, 1500, 0, 0.24, 0.24); N('sine', 1500, 180, 0.24, 0.3, 0.24); break;
      case 'bola': N('sine', 260, 120, 0, 0.12, 0.6); N('sine', 520, 300, 0, 0.05, 0.2); break;
      case 'byur': B(0, 0.42, 900, 0.85, 2800, 'bandpass', 0.6); for (let i = 0; i < 5; i++) N('sine', 420 + Math.random() * 500, 950 + Math.random() * 600, 0.05 + i * 0.05, 0.07, 0.12); break;
      case 'hujan': B(0, 1.1, 5200, 0.34, 4200, 'highpass'); for (let i = 0; i < 12; i++) N('sine', 1200 + Math.random() * 900, 700, i * 0.08 + Math.random() * 0.04, 0.03, 0.06); break;
      case 'pahala': N('triangle', hz(24), hz(24), 0, 0.1, 0.17); N('triangle', hz(31), hz(31), 0.055, 0.2, 0.17); break;
      case 'mepet': [12, 16, 19, 24, 28].forEach((s, i) => N('square', hz(s), hz(s), i * 0.045, 0.12, 0.09)); break;
      case 'kena': N('square', 300, 70, 0, 0.2, 0.28); B(0, 0.12, 1200, 0.9, 300); N('sine', 900, 1400, 0.16, 0.05, 0.12); N('sine', 1100, 1700, 0.24, 0.05, 0.1); break;
      case 'loncat': N('sine', 260, 720, 0, 0.26, 0.3); B(0, 0.25, 700, 0.3, 2200); break;
      case 'mendarat': N('sine', 150, 80, 0, 0.07, 0.3); B(0, 0.05, 900, 0.25); break;
      case 'tahan': N('sawtooth', 420, 260, 0, 0.18, 0.12); B(0, 0.25, 1400, 0.4, 600); break;
      case 'cinta': [7, 11, 14, 19, 23, 26].forEach((s, i) => N('sine', hz(s + 5), hz(s + 5), i * 0.07, 0.35, 0.12)); break;
      case 'ketawa': for (let i = 0; i < 5; i++) { N('sawtooth', 150 - i * 7, 105 - i * 6, i * 0.14, 0.11, 0.24); N('square', 75, 60, i * 0.14, 0.1, 0.14); } break;
      case 'apeskena': N('sawtooth', 320, 90, 0, 0.4, 0.3); B(0, 0.3, 800, 0.8, 250); [0, 4, 7].forEach((s, i) => N('square', hz(s + 12), hz(s + 12), 0.1 + i * 0.05, 0.1, 0.08)); break;
      case 'klik': B(0, 0.035, 2600, 0.55, 1500); N('triangle', 620, 420, 0, 0.05, 0.16); break;
      case 'kertas': B(0, 0.12, 3800, 0.38, 2000, 'bandpass', 0.7); B(0.07, 0.1, 5000, 0.25, 2600); break;
      case 'stempel': N('sine', 140, 55, 0, 0.16, 0.9); B(0, 0.06, 800, 0.7); break;
      case 'tirai': B(0, 0.75, 420, 0.5, 1300, 'bandpass', 0.6); break;
      case 'menang': [[0, 0], [4, 0.1], [7, 0.2], [12, 0.3], [7, 0.46], [12, 0.56]].forEach(([s, w]) => { N('triangle', hz(s + 12), hz(s + 12), w, s === 12 && w > 0.5 ? 0.8 : 0.16, 0.24); N('square', hz(s), hz(s), w, s === 12 && w > 0.5 ? 0.8 : 0.14, 0.07); }); break;
      case 'kalah': [[4, 0, 0.26], [3, 0.3, 0.26], [2, 0.6, 0.26], [1, 0.9, 0.95]].forEach(([s, w, d]) => { const o = N('sawtooth', hz(s - 5), hz(s - 5) * (d > 0.5 ? 0.9 : 0.985), w, d, 0.17, 0.03); void o; N('triangle', hz(s - 17), hz(s - 17) * 0.98, w, d, 0.2, 0.03); }); break;
    }
  }
  /** Suara mulut sederhana: gelombang gergaji lewat dua penyaring yang bergerak (formant). */
  private vokal(f: number[][], p0: number, p1: number, p2: number, d: number, v: number): void {
    const c = this.c!, t = c.currentTime + 0.01, o = c.createOscillator(), g = c.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(p0, t); o.frequency.linearRampToValueAtTime(p1, t + d * 0.35); o.frequency.linearRampToValueAtTime(p2, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.04); g.gain.setValueAtTime(v * 0.9, t + d * 0.6); g.gain.exponentialRampToValueAtTime(0.001, t + d);
    for (let i = 0; i < 2; i++) { const b = c.createBiquadFilter(); b.type = 'bandpass'; b.Q.value = 5; b.frequency.setValueAtTime(f[0][i], t); b.frequency.linearRampToValueAtTime(f[1][i], t + d * 0.4); b.frequency.linearRampToValueAtTime(f[2][i], t + d); o.connect(b).connect(g); }
    g.connect(this.efek); o.start(t); o.stop(t + d + 0.05);
  }
  berhenti(): void { clearInterval(this.jam); }
}
