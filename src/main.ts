// Malaikat Magang: menghubungkan mesin permainan, panggung kertas, suara, dan lembar surat.
// Author : Zainul - Engineer PT. Elmecon Multikencana
import '@fontsource/chango/latin-400.css';
import '@fontsource/mali/latin-600.css';
import '@fontsource/mali/latin-700.css';
import './gaya.css';
import { Suara } from './audio';
import { Efek, WARNA } from './fx';
import { acakDari, denah, Lembur, LEVEL } from './level';
import { Apes, benang, Pegas, Suci, Zainul, type LagakSuci, type WajahSuci } from './puppets';
import { DT, Sim, type Ev, type Haz, type Obj } from './sim';
import { muat, Panggung, potong, U } from './stage';
import { Antarmuka, BAJU, baca, hitung, tulis } from './ui';
import { Benda, Latar } from './world';

type Layar = 'judul' | 'tugas' | 'sk' | 'surat' | 'main' | 'jeda' | 'hasil' | 'lemari' | 'tamat';
const $ = (id: string) => document.getElementById(id)!;
const acak = <T>(a: readonly T[]): T => a[Math.floor(Math.random() * a.length)];

async function mulai(): Promise<void> {
  const P = new Panggung($('panggung') as HTMLCanvasElement);
  P.atur();
  await Promise.all([muat((n) => { $('muat').style.setProperty('--n', String(n)); }), document.fonts.load('20px Chango'), document.fonts.load('600 16px Mali'), document.fonts.load('700 16px Mali')]);

  const simpan = baca(), suara = new Suara(); suara.nyala = simpan.suara;
  const latar = new Latar(P.dunia), benda = new Benda(P.dunia), efek = new Efek(P, P.scene, $('komik'));
  const suci = new Suci(), zainul = new Zainul(), apes = new Apes(); P.scene.add(suci.root, zainul.root, apes.root); apes.root.visible = false;
  suci.pakai(simpan.baju);
  const logo = potong('logo', false), taliLogo = [-1.886, 1.886].map((x) => { const b = benang(8, 0.02); b.position.set(x, -0.02, -0.01); logo.add(b); return b; }); void taliLogo; P.scene.add(logo);
  const surya = potong('matahari', false); { const b = benang(12, 0.016); b.position.y = 0.72; surya.add(b); } P.scene.add(surya);
  const jari = potong('jari', true); jari.visible = false; P.scene.add(jari);

  let layar: Layar = 'judul', sim = new Sim({ items: [], len: 1e9, speed: 1.15 }), lem: Lembur | null = null, level = -1, kenaTerakhir: Haz | null = null;
  let sisa = 0, waktu = 0, skala = 1, henti = 0, lambat = 0, tirai = 1, kamera = 0, kamY = new Pegas(0, 60, 14), zoomSuci = new Pegas(1, 80, 12), logoY = new Pegas(1, 60, 8), selesaiT = 0, hujanT = 0, pestaT = 0;
  const z = { x: 0, y: 5, tx: 0, ty: 0, vx: 0, vy: 0, tiup: 0, arah: 0, senang: 0, tahan: 0 };
  const tip = { aktif: null as string | null, t: 0, sudah: new Set<number>(), bahaya: [] as Obj[], pelan: true };

  const getar = (p: number | number[]) => { if (simpan.getar) navigator.vibrate?.(p); };
  const ui = new Antarmuka(aksi);

  // ---------- alur layar ----------
  function suasana(d: number, benih: number): void { P.setSuasana(d); latar.ganti(d, benih); }
  function pamer(d = 0): void { // Suci jalan-jalan tanpa bahaya sebagai latar menu
    suci.pakai(simpan.baju);
    sim = new Sim({ items: [], len: 1e9, speed: 1.15 }, simpan.baju); lem = null; level = -1; benda.bersih(); apes.root.visible = false; suasana(d, 7); kamera = 0; P.x = 0; z.x = -0.6; z.y = 7; suci.root.visible = true;
  }
  function ganti(l: Layar): void { layar = l; if (l !== 'main' && l !== 'jeda') ui.hudSelesai(); if (l !== 'main') { jari.visible = false; ui.tip(null); } suara.suasana(l === 'main' || l === 'jeda' ? P_dunia() : 0, l === 'main' ? 1 : l === 'jeda' ? 0.2 : 0.45); }
  const P_dunia = () => (lem ? lemDunia : level >= 0 ? LEVEL[level].dunia : 0);
  let lemDunia = 0;

  function keJudul(): void { const baru = layar === 'tamat'; const go = () => { if (baru || level >= 0 || lem) pamer(simpan.tamat ? 2 : 0); ganti('judul'); ui.judul(simpan); tirai = 1; }; if (baru || level >= 0 || lem) tutupLalu(go); else go(); }
  let antre: (() => void) | null = null;
  function tutupLalu(f: () => void): void { tirai = 0; if (P.buka < 0.03) { antre = null; f(); } else { antre = f; suara.bunyi('tirai'); } }

  function berangkat(n: number): void {
    ui.bersih();
    tutupLalu(() => {
      level = n; lem = null; const l = LEVEL[n]; benda.bersih(); sim = new Sim(denah(l), simpan.baju); siapkan(l.dunia, 31 + n, `${l.tempat}`);
      tip.bahaya = sim.objs.filter((o) => o.k !== 'pahala'); tip.pelan = simpan.bintang[n] === 0; tip.sudah.clear(); apes.root.visible = !!l.bos;
    });
  }
  function lembur(): void {
    ui.bersih();
    tutupLalu(() => { const benih = Date.now() % 1e9; level = -1; lem = new Lembur(acakDari(benih)); lemDunia = 0; benda.bersih(); sim = new Sim({ items: lem.lanjut(24), len: 1e9, speed: 1.5 }, simpan.baju); siapkan(0, benih % 997, 'Lembur'); tip.bahaya = []; apes.root.visible = false; });
  }
  function siapkan(d: number, benih: number, nama: string): void {
    suasana(d, benih); kenaTerakhir = null; selesaiT = 0; sisa = 0; lambat = 0; henti = 0; P.x = kamTuju(); kamera = kamTuju() - sim.x; z.x = -1; z.y = 8; tip.aktif = null; tip.t = 0;
    U.uBuka.value = -1; tirai = 1; suara.bunyi('tirai'); ui.hudMulai(sim, nama); ganti('main');
  }
  // layar lebar: Suci di kiri, lembar menu di kanan; layar tegak: lembar menu di bawah panggung
  const kamTuju = () => sim.x + P.half * (layar === 'main' || layar === 'jeda' || layar === 'hasil' ? (P.potret ? 0.42 : 0.5) : !P.potret ? 0.42 : layar === 'judul' || layar === 'tamat' ? -0.22 : 0);

  function akhir(): void {
    const menang = sim.mode === 'menang';
    if (lem) { const m = Math.floor(sim.x), baru = m > simpan.lembur; if (baru) simpan.lembur = m; tulis(simpan); ganti('hasil'); ui.hasilLembur(m, simpan.lembur, baru, kenaTerakhir); return; }
    const total = () => simpan.bintang.reduce((a, b) => a + hitung(b), 0), punya = () => BAJU.filter((b) => total() >= b.butuh).length, dulu = punya();
    if (menang) { const [a, b, c] = sim.nilai(); simpan.bintang[level] |= (a ? 1 : 0) | (b ? 2 : 0) | (c ? 4 : 0); if (LEVEL[level].bos) simpan.tamat = true; tulis(simpan); }
    ganti('hasil'); ui.hasil(level, sim, punya() - dulu, kenaTerakhir, level === LEVEL.length - 1);
    if (menang) sim.nilai().forEach((ok, i) => ok && setTimeout(() => { if (layar === 'hasil') { suara.bunyi('stempel'); getar(14); } }, 380 + i * 260));
  }

  function aksi(a: string, n: string): void {
    suara.bangun(); suara.bunyi(a === 'surat' || a === 'lanjut' || a === 'tugas' ? 'kertas' : 'klik'); const i = Number(n);
    switch (a) {
      case 'judul': keJudul(); break;
      case 'lanjut': { const k = simpan.bintang.findIndex((b) => b === 0), q = k < 0 ? 0 : k; if (!simpan.sk) { ganti('sk'); ui.sk(); } else { ganti('surat'); ui.surat(q, simpan); } break; }
      case 'skok': simpan.sk = true; tulis(simpan); ganti('surat'); ui.surat(0, simpan); break;
      case 'tugas': if (level >= 0 || lem) tutupLalu(() => { pamer(); ganti('tugas'); ui.tugas(simpan); tirai = 1; }); else { ganti('tugas'); ui.tugas(simpan); } break;
      case 'surat': ganti('surat'); ui.surat(i, simpan); break;
      case 'berangkat': case 'ulang': berangkat(i); break;
      case 'lembur': lembur(); break;
      case 'jeda': if (layar === 'main' && !sim.selesai) { ganti('jeda'); ui.jeda(simpan, level); } break;
      case 'teruskan': ui.bersih(); ganti('main'); break;
      case 'lemari': ganti('lemari'); ui.lemari(simpan); break;
      case 'baju': simpan.baju = n as typeof simpan.baju; tulis(simpan); suci.pakai(simpan.baju); suara.bunyi('kertas'); efek.sebar(sim.x, 2.2, WARNA.pesta, 18, { v: 3.4, z: 0.4 }); ui.lemari(simpan); break;
      case 'suara': simpan.suara = !simpan.suara; tulis(simpan); suara.setNyala(simpan.suara); segarkan(); break;
      case 'getar': simpan.getar = !simpan.getar; tulis(simpan); getar(30); segarkan(); break;
      case 'tamat': tutupLalu(() => { pamer(2); suci.pakai('blazer'); ganti('tamat'); ui.tamat(simpan.bintang.reduce((x, b) => x + hitung(b), 0)); tirai = 1; pestaT = 6; }); break;
    }
  }
  function segarkan(): void { if (layar === 'judul') ui.judul(simpan); else if (layar === 'jeda') ui.jeda(simpan, level); }

  // ---------- kejadian dari mesin ----------
  const KATA: Record<Haz, string> = { pot: 'BENJOL!', durian: 'ADUH DURI!', pisang: 'GEDEBUK!', bola: 'GOOOL!', piano: 'JRENG!', awan: 'BASAH!', genangan: 'BYUR!', got: 'NYEMPLUNG!', kucing: 'EKORKU!', bakso: 'SAMBAL!' };
  function tangani(e: Ev): void {
    switch (e.e) {
      case 'tiup': {
        efek.hembus(e.x, e.y, e.dx, e.dy); suara.bunyi('tiup'); U.uTiup.value = 1; P.dorong = Math.max(P.dorong, 0.25); getar(8);
        z.tiup = 1; z.tahan = 0.3; z.arah = Math.atan2(e.dy, e.dx); z.tx = e.x - e.dx * 1.35; z.ty = Math.max(1.5, e.y - e.dy * 1.35); zainul.gepeng.v = -5; break;
      }
      case 'habis': suara.bunyi('habis'); efek.kata('NGOS-NGOSAN!', z.x, z.y + 0.6, 'biru'); getar([20, 40, 20]); break;
      case 'goyang': if (e.o.k === 'awan') efek.kata('HALO SUCI~', e.o.x, e.o.y + 0.5, 'biru'); else if (e.o.k === 'bola') suara.bunyi('bola'); else suara.bunyi('goyang'); break;
      case 'jatuh': suara.bunyi('putus'); break;
      case 'terbang': {
        const o = e.o; if (o.k === 'awan') { suara.bunyi('tahan'); efek.kata('IH, GITU.', o.x, o.y, 'biru'); efek.sebar(o.x, o.y, WARNA.air, 10); break; }
        suara.bunyi(o.k === 'bola' ? 'bola' : 'dug'); if (o.k === 'durian') henti = Math.max(henti, 0.05); efek.sebar(o.x, o.y, o.k === 'durian' ? WARNA.durian : o.k === 'pisang' ? WARNA.kuning : WARNA.pesta, 7); if (!o.balik && Math.random() < 0.6) efek.kata(acak(['HUS!', 'MINGGIR!', 'WUS!', 'SANA!']), o.x - Math.sign(o.vx || 1) * 0.5, o.y + 0.95); break;
      }
      case 'retak': suara.bunyi('dug'); henti = Math.max(henti, 0.06); efek.kata('BERAT! LAGI!', e.o.x, e.o.y + 0.4, 'kuning'); efek.sebar(e.o.x, e.o.y, WARNA.durian, 8); break;
      case 'hancur': {
        const o = e.o; if (o.k === 'piano') { suara.bunyi('piano'); P.trauma = 0.85; efek.sebar(o.x, 0.6, WARNA.kayu, 22, { v: 4.5, naik: 3, lebar: 0.9 }); efek.kata('JRENG!', o.x, 2.6, 'besar'); getar([30, 30, 60]); henti = 0.06; }
        else { suara.bunyi(o.k === 'pot' ? 'pecah' : 'dug'); efek.sebar(o.x, o.y, o.k === 'pot' ? WARNA.pot : WARNA.durian, 14, { v: 3.6, naik: 2 }); P.trauma = Math.max(P.trauma, 0.2); } break;
      }
      case 'kabur': suara.bunyi('meong'); efek.kata('MEONG!', e.o.x, 1.3, 'kuning'); break;
      case 'hujan': suara.bunyi('hujan'); break;
      case 'cinta': suara.bunyi('cinta'); suara.redam(1.5); efek.kata('BAKSOOO...', e.o.x, 3, 'pink'); break;
      case 'sadar': suara.bunyi('tahan'); efek.kata(sim.dorong > 0 ? 'FOKUS!' : 'HAMBAR.', e.o.x, 2.7); break;
      case 'ambil': suara.bunyi('pahala'); efek.sebar(e.o.x, e.o.y, WARNA.emas, 5, { v: 2 }); break;
      case 'mepet': suara.bunyi('mepet'); efek.kata('MEPET! +NAPAS', e.x, e.y + 0.6, 'kuning besar'); efek.sebar(e.x, e.y, WARNA.emas, 16, { v: 4 }); lambat = 0.32; z.senang = 0.8; break;
      case 'loncat': suara.bunyi('loncat'); if (Math.random() < 0.5) suara.bunyi('hap'); suci.gepeng.v = 5; efek.sebar(sim.x, 0.1, WARNA.daun, 6, { v: 1.6, naik: 0.6 }); break;
      case 'mendarat': suara.bunyi('mendarat'); suci.gepeng.v = -6; efek.sebar(sim.x, 0.08, [0xfffdf6, 0xe9c9a0], 6, { v: 1.5, naik: 0.5, umur: 0.5 }); break;
      case 'tahan': suara.bunyi('tahan'); efek.kata('EH EH EH', sim.x, 3, 'pink'); break;
      case 'dorong': suara.bunyi('loncat', 0.7); break;
      case 'cepat': break;
      case 'kena': {
        kenaTerakhir = e.k; suara.bunyi('kena'); suara.bunyi(e.k === 'genangan' || e.k === 'got' || e.k === 'awan' ? 'byur' : e.k === 'pisang' ? 'licin' : 'aduh'); suara.redam(0.6); henti = 0.09; P.trauma = Math.max(P.trauma, 0.62); P.dorong = 1; suci.gepeng.x = 0.42; getar(70);
        efek.bentur(sim.x + 0.15, sim.y + (e.y > 1.4 ? 2 : 0.7), 1.75, -0.14); efek.kata(KATA[e.k], sim.x + 0.3, sim.y + 3.1, 'merah besar'); efek.sebar(e.x, Math.max(0.5, Math.min(2.6, e.y)), e.k === 'awan' || e.k === 'genangan' || e.k === 'got' ? WARNA.air : WARNA.pesta, 18, { v: 4, naik: 2.4 }); break;
      }
      case 'kalah': suara.bunyi('kalah'); suara.redam(1.6); lambat = 0.5; efek.sebar(sim.x + 0.6, 1.4, [0xfffdf6, 0xfffdf6, 0xe9c9a0], 16, { v: 2.6, naik: 4, s: 2.2, berat: 3, umur: 2.6 }); break;
      case 'menang': suara.bunyi('menang'); suara.redam(1.4); pestaT = 1.6; z.senang = 9; getar([20, 30, 20, 30, 50]); break;
      case 'apesDatang': suara.bunyi('ketawa'); efek.kata('HUE HUE HUE', sim.apes!.x, 5.6, 'ungu besar'); P.trauma = 0.5; break;
      case 'apesLempar': if (Math.random() < 0.4) suara.bunyi('ketawa', 0.6); else suara.bunyi('tahan'); apes.gepeng.v = -4; break;
      case 'apesKena': suara.bunyi('apeskena'); henti = 0.1; P.trauma = 0.6; apes.gepeng.x = 0.5; efek.bentur(sim.apes!.x - 0.85, sim.apes!.y - 0.5, 1.2); efek.sebar(sim.apes!.x, sim.apes!.y, WARNA.abu, 20, { v: 5 }); efek.kata(acak(['RASAIN!', 'BALIKIN!', 'NIH!', 'RETUR!']), sim.apes!.x - 0.6, sim.apes!.y + 0.6, 'besar'); z.senang = 0.6; getar(40); break;
      case 'apesTamat': lambat = 1; pestaT = 1.5; suara.bunyi('menang'); efek.kata('NASIB BURUK TAMAT!', sim.x + 1, 5, 'kuning besar'); break;
    }
  }

  // ---------- petunjuk: waktu melambat sampai pemain mencoba ----------
  function petunjuk(dt: number): number {
    if (layar !== 'main' || level < 0 || sim.selesai) return 1;
    const t = LEVEL[level].tips; if (!t) return 1;
    const daftar: [number, Obj][] = sim.apes ? sim.objs.filter((o) => o.lempar && o.k === 'pot').slice(0, 1).map((o) => [0, o]) : tip.bahaya.map((o, i) => [i, o] as [number, Obj]).filter(([i]) => i in t);
    for (const [i, o] of daftar) {
      if (tip.sudah.has(i)) continue;
      const d = o.x - sim.x, lubang = o.k === 'genangan' || o.k === 'got';
      const beres = !Sim.bahaya(o) || d < -0.9 || (lubang && sim.y > 0.02 && d < 1.6) || (o.k === 'piano' && (sim.tahan > 0 || sim.dorong > 0) && o.f !== 'diam');
      const tampil = o.k === 'pot' || o.k === 'durian' || o.k === 'piano' ? o.f !== 'diam' : d < 3.6;
      if (beres) { if (tip.aktif) ui.tip(null); tip.sudah.add(i); tip.aktif = null; tip.t = 0; jari.visible = false; return 1; }
      if (!tampil) return 1;
      tip.aktif = t[i]; ui.tip(t[i]);
      const siap = o.k === 'pot' || o.k === 'durian' ? o.f === 'jatuh' && o.y < 5.9 : o.k === 'piano' ? o.f === 'goyang' && o.t > 0.45 : lubang ? d < 1.3 && sim.diTanah : o.k === 'awan' ? o.f !== 'diam' && Math.abs(d) < 1.1 : d < 2.1;
      if (!siap) { jari.visible = false; return 1; }
      tip.t += dt;
      const p = (waktuNyata * 1.15) % 1, e = p < 0.75 ? 1 - (1 - p / 0.75) ** 3 : 1; jari.visible = true;
      const [ax, ay, bx, by] = lubang ? [sim.x + 0.1, 0.9, sim.x + 0.1, 2.9] : o.k === 'piano' ? [sim.x + 0.8, 1.5, sim.x - 1, 1.5] : o.lempar ? [o.x, o.y - 0.9, o.x, o.y + 0.9] : [o.x - 0.8, o.y + (o.k === 'bakso' ? 1.3 : o.k === 'kucing' || o.k === 'pisang' || o.k === 'bola' ? 0.35 : 0), o.x + 1, o.y + (o.k === 'bakso' ? 1.3 : o.k === 'kucing' || o.k === 'pisang' || o.k === 'bola' ? 0.35 : 0)];
      jari.position.set(ax + (bx - ax) * e, ay + (by - ay) * e, 0.95); jari.scale.setScalar(p > 0.85 ? Math.max(0.01, (1 - p) / 0.15) : 1);
      return tip.pelan && tip.t < 7 ? 0.1 : 1;
    }
    return 1;
  }

  // ---------- tiap gambar ----------
  let lalu = performance.now(), waktuNyata = 0, berat = 0, nBingkai = 0;
  function gerakSuci(dt: number, xLama: number): void {
    const laju = dt > 0 ? Math.max(0, (sim.x - xLama) / dt) : 0, ancam = sim.objs.some((o) => (o.f === 'jatuh' && Math.abs(o.x - sim.x) < 1.3) || (o.f === 'hujan'));
    let gaya: LagakSuci['gaya'] = 'jalan', muka: WajahSuci = 'normal';
    if (sim.mode === 'kalah') { gaya = 'rebah'; muka = 'hurt'; }
    else if (sim.mode === 'menang' || layar === 'tamat') { gaya = 'senang'; muka = 'happy'; }
    else if (sim.sakit > 0) { gaya = 'sakit'; muka = 'hurt'; }
    else if (sim.mode === 'cinta') { gaya = 'cinta'; muka = 'love'; }
    else if (sim.y > 0.02) { gaya = 'melayang'; muka = sim.vy > 0 ? 'shock' : 'happy'; }
    else if (sim.tahan > 0) { gaya = 'tahan'; muka = 'shock'; }
    else if (sim.dorong > 0) { gaya = 'lari'; muka = 'shock'; }
    else if (ancam) muka = 'shock'; else if (z.senang > 0 || layar === 'lemari') muka = 'happy';
    if (layar === 'lemari' && gaya === 'jalan') gaya = 'diam';
    suci.muka(muka); suci.gerak(dt, waktu, { gaya, laju: gaya === 'jalan' || gaya === 'lari' ? laju : 0 });
    const s = zoomSuci.ke(layar === 'lemari' ? 1.3 : 1, dt); suci.root.scale.multiplyScalar(s); suci.root.position.set(sim.x, sim.y, 0);
    suci.root.visible = !(sim.kebal > 0 && sim.sakit <= 0 && !sim.selesai && Math.floor(waktu * 11) % 2 === 0);
  }
  function gerakZainul(dt: number): void {
    z.tahan -= dt; z.tiup = Math.max(0, z.tiup - dt * (z.tahan > 0 ? 0 : 7)); z.senang -= dt;
    const menu = layar !== 'main' && layar !== 'jeda' && layar !== 'hasil';
    const awan = !menu && sim.objs.some((o) => o.k === 'awan' && (o.f === 'jalan' || o.f === 'hujan') && Math.abs(o.x - sim.x) < 2.6); // jangan menutupi awan yang harus ditiup
    if (z.tahan <= 0) { z.tx = sim.x + (menu ? (P.potret ? -1.95 : layar === 'judul' ? 3.2 : -2.1) : awan ? 2.1 : P.potret ? -0.8 : -1.2) + Math.sin(waktu * 0.9) * (menu ? 0.12 : 0.25); z.ty = (menu ? Math.min(3.45, P.potret ? P.atas + P.geserY - (layar === 'judul' ? 4.5 : 2.6) : layar === 'judul' ? 3.05 : 9) : 4.95) + Math.sin(waktu * 1.7) * 0.2 - (sim.pusing > 0 ? 0.7 : 0); }
    const k = z.tahan > 0 ? 420 : 46, c = z.tahan > 0 ? 34 : 9.5, n = Math.max(1, Math.ceil(dt / 0.01)), h = dt / n;
    for (let i = 0; i < n; i++) { z.vx += ((z.tx - z.x) * k - z.vx * c) * h; z.vy += ((z.ty - z.y) * k - z.vy * c) * h; z.x += z.vx * h; z.y += z.vy * h; }
    zainul.root.position.set(z.x, z.y, z.tiup > 0 ? 0.4 : -0.3); zainul.muka(sim.pusing > 0 ? 'pusing' : z.tiup > 0.2 ? 'tiup' : z.senang > 0 || layar === 'tamat' ? 'senang' : 'normal');
    zainul.gerak(dt, waktu, { vx: z.vx - sim.speed, tiup: z.tiup, arah: z.arah, pusing: sim.pusing > 0, senang: z.senang > 0 || layar === 'tamat' });
  }

  let manual = false; // pengujian otomatis memajukan waktu sendiri
  function bingkai(kini: number): void {
    requestAnimationFrame(bingkai);
    const mentah = (kini - lalu) / 1000; lalu = kini;
    if (!manual) langkah(mentah);
  }
  function langkah(mentah: number): void {
    const dt = Math.min(0.05, mentah); waktuNyata += dt;
    if (mentah < 0.2 && layar === 'main') { berat += mentah; if (++nBingkai === 70) { if (berat / nBingkai > 1 / 41) P.ringankan(); berat = 0; nBingkai = 0; } }
    const henti0 = henti > 0; henti = Math.max(0, henti - dt); lambat = Math.max(0, lambat - dt);
    const tujuan = layar === 'jeda' ? 0 : henti0 ? 0 : lambat > 0 ? 0.3 : petunjuk(dt); skala = tujuan < skala ? tujuan : Math.min(tujuan, skala + dt * 5); if (layar === 'jeda') skala = 0;
    const d = dt * skala, xLama = sim.x; waktu += d;
    const jalan = !(layar === 'main' && U.uBuka.value < 0.55);
    if (jalan) {
      sisa += layar === 'lemari' || layar === 'tamat' ? 0 : d;
      while (sisa >= DT) { sim.step(DT); lem?.urus(sim); sisa -= DT; }
      if (sim.ev.length) { const ev = sim.ev; sim.ev = []; for (const e of ev) tangani(e); }
    }
    if (lem && layar === 'main') { const w = Math.floor(sim.x / 120) % 4; if (w !== lemDunia) { lemDunia = w; P.setSuasana(w); suara.suasana(w, 1); } }
    // kamera, tirai, latar berdiri
    const t = kamTuju() - sim.x; kamera += (t - kamera) * Math.min(1, dt * 3); P.x = sim.x + kamera; P.geserY = kamY.ke(!P.potret ? 0 : -(P.atas - P.bawah) * (layar === 'judul' ? 0.13 : layar === 'lemari' ? 0.2 : layar === 'tamat' ? 0.36 : 0), dt);
    P.buka += (tirai - P.buka) * Math.min(1, dt * (tirai ? 3.4 : 7)); if (antre && P.buka < 0.03) { const f = antre; antre = null; f(); }
    if (layar === 'main' && P.buka > 0.12) U.uBuka.value = Math.min(1, U.uBuka.value + dt * 1.35); else if (layar !== 'main' && layar !== 'jeda') U.uBuka.value = Math.min(1, U.uBuka.value + dt * 1.35);
    latar.urus(P.x); benda.perbarui(sim, d, waktu, P);
    gerakSuci(d, xLama); gerakZainul(d);
    if (sim.apes) { apes.root.position.set(sim.apes.x, sim.apes.y, 0.05); apes.gerak(d, waktu, sim.apes.kena, sim.apes.tamat); apes.root.visible = sim.apes.y > -4; }
    for (const o of sim.objs) if (o.k === 'awan' && o.f === 'hujan') { hujanT += d; while (hujanT > 0.016) { hujanT -= 0.016; efek.sebar(o.x + (Math.random() - 0.5) * 1.3, o.y - 0.5, WARNA.air, 1, { v: 0.2, naik: -5, berat: 14, umur: 0.8, s: 0.8, lebar: 0.1 }); } }
    if (sim.mode === 'cinta' && Math.random() < d * 5) efek.sebar(sim.x + 0.3, 2.6, [0xf0338a, 0xff9cc8], 1, { v: 0.6, naik: 2, berat: 0.5, s: 1.3 });
    if (pestaT > 0) { pestaT -= d; if (Math.random() < d * 34) efek.sebar(P.x + (Math.random() - 0.5) * P.half * 1.6, P.atas - 0.8, WARNA.pesta, 3, { v: 1.5, naik: 0, berat: 1.8, umur: 2.4, s: 1.3, z: 0.5 }); }
    efek.gerak(d);
    const ly = logoY.ke(layar === 'judul' ? 0 : 1, dt), ls = P.potret ? Math.min(1, (P.half * 2) / 5.75) * 0.98 : Math.min(1.25, P.half / 7.6); // jangan sampai tertutup tirai di layar 4:3
    logo.visible = ly < 0.97; logo.position.set(P.x - (P.potret ? 0 : P.half * 0.42), P.atas + P.geserY - (P.potret ? 1.2 : 1.75) + ly * 6, 1.05); logo.scale.setScalar(ls * 0.93); logo.rotation.z = Math.sin(waktuNyata * 1.1) * 0.018; logo.rotation.y = Math.sin(waktuNyata * 0.8) * 0.06;
    surya.position.set(P.x + P.half * (P.potret ? 0.62 : 0.95), P.atas - (layar === 'judul' ? 5.4 : 2.4), -7.6); surya.rotation.z = Math.sin(waktuNyata * 0.7) * 0.09; surya.scale.setScalar(1.15); surya.visible = P.surya;
    if (layar === 'main') {
      ui.hudUrus(sim, !!lem);
      if (sim.selesai) { selesaiT += dt; const tunggu = sim.mode === 'kalah' ? 1.5 : 2.1; if (selesaiT > tunggu) akhir(); }
    }
    P.gambar(dt, waktu);
  }

  // ---------- sentuhan ----------
  const k = P.kanvas; let tunjuk: { id: number; x: number; y: number; w: [number, number]; t: number; tiup: boolean } | null = null;
  k.addEventListener('pointerdown', (e) => { suara.bangun(); if (layar !== 'main' || tunjuk) return; tunjuk = { id: e.pointerId, x: e.clientX, y: e.clientY, w: P.keDunia(e.clientX, e.clientY), t: performance.now(), tiup: false }; k.setPointerCapture?.(e.pointerId); });
  k.addEventListener('pointermove', (e) => {
    if (!tunjuk || e.pointerId !== tunjuk.id || layar !== 'main') return;
    const [x, y] = P.keDunia(e.clientX, e.clientY), jauh = Math.hypot(e.clientX - tunjuk.x, e.clientY - tunjuk.y);
    if (!tunjuk.tiup && jauh > 24) { const a = P.keDunia(tunjuk.x, tunjuk.y); tunjuk.tiup = true; bukaWaktu(); sim.tiup(a[0], a[1], x, y); }
    if (tunjuk.tiup) sim.sambar(x, y);
  });
  const lepas = (e: PointerEvent) => { if (!tunjuk || e.pointerId !== tunjuk.id) return; const p = tunjuk; tunjuk = null; if (layar === 'main' && !p.tiup && e.type === 'pointerup' && performance.now() - p.t < 450) { const a = P.keDunia(p.x, p.y); bukaWaktu(); sim.tiup(a[0], a[1], a[0], a[1]); } };
  k.addEventListener('pointerup', lepas); k.addEventListener('pointercancel', lepas);
  function bukaWaktu(): void { if (skala < 0.5 && henti <= 0) skala = 0.5; }
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { aksi(layar === 'jeda' ? 'teruskan' : layar === 'main' ? 'jeda' : 'judul', ''); return; }
    if (layar !== 'main' || e.repeat || !e.key.startsWith('Arrow')) return;
    e.preventDefault(); suara.bangun(); bukaWaktu();
    const dx = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0, dy = e.key === 'ArrowUp' ? 1 : e.key === 'ArrowDown' ? -1 : 0;
    // papan ketik: kiri/kanan mengenai bahaya terdekat yang bisa ditiup, atas/bawah mengenai Suci
    const o = sim.objs.filter((q) => Sim.bahaya(q) && !['piano', 'genangan', 'got'].includes(q.k) && q.f !== 'goyang' && Math.abs(q.x - sim.x) < 3 && (q.f === 'jatuh' || q.f === 'jalan' || q.f === 'hujan' || q.y < 1)).sort((a, b) => Math.abs(a.x - sim.x) - Math.abs(b.x - sim.x))[0];
    const [cx, cy] = o && (dx !== 0 || o.lempar) ? [o.x, o.y + (o.k === 'bakso' ? 1.3 : 0.2)] : [sim.x, sim.y + 1.3];
    sim.tiup(cx - dx * 0.4, cy - dy * 0.4, cx + dx * 0.4, cy + dy * 0.4);
  });
  addEventListener('resize', () => P.atur());
  document.addEventListener('visibilitychange', () => { suara.tidur(document.hidden); lalu = performance.now(); if (document.hidden && layar === 'main') aksi('jeda', ''); });
  // tombol kembali HP: balik ke judul dulu, baru keluar
  history.replaceState({ m: 0 }, ''); history.pushState({ m: 1 }, '');
  addEventListener('popstate', () => { if (layar === 'judul') { history.back(); return; } history.pushState({ m: 1 }, ''); if (layar === 'main') aksi('jeda', ''); else keJudul(); });

  if (import.meta.env.DEV || location.hash === '#uji') (window as unknown as Record<string, unknown>).__uji = { P, U, get sim() { return sim; }, get layar() { return layar; }, get tip() { return tip.aktif; }, aksi, simpan, langkah, manual: (b: boolean) => { manual = b; } };
  pamer(simpan.tamat ? 2 : 0); ganti('judul'); ui.judul(simpan); U.uBuka.value = -1; document.body.classList.add('siap'); requestAnimationFrame((t) => { lalu = t; bingkai(t); });
}

mulai().catch((e) => { console.error(e); $('muat').innerHTML = '<p>Panggungnya gagal dibuka. Muat ulang halaman, atau coba browser lain.</p>'; });
