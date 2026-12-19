// Lembar-lembar kertas di atas panggung: surat tugas, kartu absen, laporan, lemari baju, dan papan napas.
// Author : Zainul - Engineer PT. Elmecon Multikencana
import { ATLAS, SHEET } from './atlas';
import { LEVEL } from './level';
import type { Baju, Haz, Sim } from './sim';

export interface Simpanan { bintang: number[]; baju: Baju; suara: boolean; getar: boolean; lembur: number; sk: boolean; tamat: boolean }
const KUNCI = 'malaikat-magang.v1';
export const kosong = (): Simpanan => ({ bintang: LEVEL.map(() => 0), baju: 'kemeja', suara: true, getar: true, lembur: 0, sk: false, tamat: false });
/** Bintang disimpan sebagai tiga bit: 1 sampai, 2 tanpa lecet, 4 pahala cukup. */
export const hitung = (b: number) => (b & 1) + ((b >> 1) & 1) + ((b >> 2) & 1);
export function baca(): Simpanan {
  const k = kosong();
  try {
    const j = JSON.parse(localStorage.getItem(KUNCI) ?? '{}') as Partial<Simpanan>;
    const s = { ...k, ...j };
    s.bintang = LEVEL.map((_, i) => { const n = Number(j.bintang?.[i]); return Number.isInteger(n) && n >= 0 && n < 8 ? n : 0; });
    if (!BAJU.some((b) => b.id === s.baju)) s.baju = 'kemeja';
    return s;
  } catch { return k; }
}
export function tulis(s: Simpanan): void { try { localStorage.setItem(KUNCI, JSON.stringify(s)); } catch { /* mode privat: main tanpa simpan */ } }

export const BAJU: { id: Baju; nama: string; ket: string; efek: string; butuh: number }[] = [
  { id: 'kemeja', nama: 'Kemeja lamaran', ket: 'Disetrika tiga kali. Tetap ada lipatan.', efek: 'Standar kantor', butuh: 0 },
  { id: 'daster', nama: 'Daster batik', ket: 'Seragam resmi hari Minggu. Anginnya masuk semua.', efek: 'Terbang lebih tinggi', butuh: 5 },
  { id: 'hujan', nama: 'Jas hujan', ket: 'Beli di lampu merah, dua puluh ribu.', efek: 'Kebal awan dan genangan', butuh: 10 },
  { id: 'kebaya', nama: 'Kebaya wisuda', ket: 'Masih muat. Suci terharu, langkahnya jadi anggun.', efek: 'Jalan lebih pelan', butuh: 16 },
  { id: 'astronot', nama: 'Baju astronot', ket: 'Yang dilamar posisi admin. Siapa tahu.', efek: 'Melayang lebih lama', butuh: 22 },
  { id: 'blazer', nama: 'Blazer MT', ket: 'Saku dalamnya isi permen.', efek: 'Nyawa tambah satu', butuh: 28 },
];
export const GAGAL: Record<Haz, string> = {
  pot: 'Potnya selamat. Kepala Suci tidak.', durian: 'Rezeki durian runtuh. Rezekinya kena kepala.', pisang: 'Kulit pisang: 1. Suci: 0.', bola: 'Gol. Anak-anak gang merayakan.', piano: 'Nada terakhir yang Suci dengar: fa kres.',
  awan: 'CV-nya basah. Tulisannya luntur, tinggal hobi.', genangan: 'Ternyata genangannya dalam. Ada ikannya.', got: 'Suci masuk got. Gotnya minta maaf.', kucing: 'Ekornya terinjak. Kucingnya sudah menghubungi pengacara.', bakso: 'Sambal tumpah di kemeja. Baksonya enak, sih.',
};

/** Gambar dari lembar tekstur sebagai elemen HTML. */
export function gbr(key: string, tinggi: number, kelas = ''): string {
  const [s, x, y, w, h] = ATLAS[key], f = tinggi / h;
  return `<i class="gbr ${kelas}" style="width:${(w * f).toFixed(1)}px;height:${tinggi}px;background-image:url(./${s ? 'latar' : 'boneka'}.webp);background-size:${(SHEET[s][0] * f).toFixed(1)}px auto;background-position:${(-x * f).toFixed(1)}px ${(-y * f).toFixed(1)}px"></i>`;
}
const no = (n: number) => String(n).padStart(2, '0');
const cap = (b: number, bit: number, t = 22) => gbr('pahala', t, b & bit ? 'cap' : 'cap hampa');
const tiga = (b: number, t = 22) => `<span class="tiga" aria-label="${hitung(b)} dari 3 bintang">${cap(b, 1, t)}${cap(b, 2, t)}${cap(b, 4, t)}</span>`;
const tombol = (aksi: string, teks: string, kelas = '', data = '') => `<button class="tbl ${kelas}" data-aksi="${aksi}" data-n="${data}">${teks}</button>`;
const tutup = (aksi = 'judul') => `<button class="silang" data-aksi="${aksi}" aria-label="Tutup">×</button>`;

export class Antarmuka {
  private readonly lembar = document.getElementById('lembar')!; private readonly hud = document.getElementById('hud')!; private readonly tips = document.getElementById('tips')!;
  private hatiLama = -1; private napasLama = ''; private maju = -1; private info = '';

  constructor(aksi: (a: string, n: string) => void) {
    // tombol jeda langsung bereaksi saat disentuh: habis mengusap cepat, browser bisa menganggapnya ketukan ganda dan membuang "click"
    document.addEventListener('pointerdown', (e) => { if ((e.target as HTMLElement).closest('.jeda')) aksi('jeda', ''); });
    document.addEventListener('click', (e) => { const b = (e.target as HTMLElement).closest<HTMLElement>('[data-aksi]'); if (b && !b.hasAttribute('disabled') && (b.className !== 'jeda' || e.detail === 0)) aksi(b.dataset.aksi!, b.dataset.n ?? ''); });
  }
  private isi(kelas: string, html: string): void { this.lembar.className = `ada ${kelas}`; this.lembar.innerHTML = html; this.lembar.scrollTop = 0; }
  bersih(): void { this.lembar.className = ''; this.lembar.innerHTML = ''; }
  get terbuka(): string { return this.lembar.className; }

  judul(s: Simpanan): void {
    const n = s.bintang.findIndex((b) => b === 0), mulai = s.bintang[0] === 0;
    this.isi('judul', `<div class="kaki">
      ${tombol('lanjut', mulai ? 'Mulai magang' : n < 0 ? 'Main lagi' : `Lanjut tugas ${n + 1}`, 'besar')}
      <div class="sebaris">${tombol('tugas', 'Kartu absen', 'kuning')}${tombol('lemari', 'Lemari baju', 'biru')}${tombol('lembur', 'Lembur', 'hijau')}</div>
      <div class="sebaris kecil">${this.saklar(s)}</div>
      <p class="kredit">Author : Zainul - Engineer PT. Elmecon Multikencana</p></div>`);
  }
  saklar(s: Simpanan): string { return `<button class="teks" data-aksi="suara" aria-pressed="${s.suara}">Suara ${s.suara ? 'nyala' : 'mati'}</button><button class="teks" data-aksi="getar" aria-pressed="${s.getar}">Getar ${s.getar ? 'nyala' : 'mati'}</button>`; }

  sk(): void {
    this.isi('tengah', `<article class="surat"><header><b>KANTOR PUSAT LANGIT</b><span>Bagian Keselamatan Manusia</span></header>
      <h2>Surat Keputusan</h2><p>Saudara <b>Zainul</b> diterima sebagai <b>malaikat magang</b>.</p>
      <dl><dt>Masa magang</dt><dd>12 tugas</dd><dt>Klien</dt><dd>Suci Maharani, pencari kerja</dd><dt>Sayap</dt><dd>kertas bekas PR</dd><dt>Halo</dt><dd>kawat jemuran</dd><dt>Seragam</dt><dd>bebas sopan, sarung boleh</dd></dl>
      <p class="kecil">Suci tidak bisa melihat Anda. Dia cuma akan bilang, "kok anginnya enak, ya."</p><span class="stempel">DITERIMA</span>
      ${tombol('skok', 'Siap, laksanakan', 'besar')}</article>`);
  }
  surat(n: number, s: Simpanan): void {
    const l = LEVEL[n];
    this.isi('tengah', `<article class="surat">${tutup('tugas')}<header><b>KANTOR PUSAT LANGIT</b><span>No. ${no(n + 1)}/MGG/LNGT</span></header>
      <h2>Surat Tugas ${n + 1}</h2><p>${l.surat}</p><dl><dt>Tujuan</dt><dd>${l.tempat}</dd><dt>Posisi</dt><dd>${l.posisi}</dd></dl>
      ${s.bintang[n] ? `<p class="dulu">Nilai sebelumnya ${tiga(s.bintang[n], 26)}</p>` : `<span class="stempel">${l.bos ? 'GAWAT' : 'SEGERA'}</span>`}
      ${tombol('berangkat', 'Berangkat', 'besar', String(n))}</article>`);
  }
  tugas(s: Simpanan): void {
    const total = s.bintang.reduce((a, b) => a + hitung(b), 0);
    this.isi('tengah', `<article class="absen">${tutup()}<header><h2>Kartu Absen</h2><span>Zainul, malaikat magang</span><b>${total}<small>/36</small></b></header><ol>
      ${LEVEL.map((l, i) => { const buka = i === 0 || s.bintang[i - 1] > 0; return `<li><button data-aksi="surat" data-n="${i}" ${buka ? '' : 'disabled'}><em>${no(i + 1)}</em><span>${buka ? l.tempat : 'Menunggu tugas sebelumnya'}</span>${buka ? tiga(s.bintang[i]) : ''}</button></li>`; }).join('')}</ol></article>`);
  }
  hasil(n: number, sim: Sim, baru: number, kena: Haz | null, terakhir: boolean): void {
    const [a, b, c] = sim.nilai(), l = LEVEL[n], bit = (a ? 1 : 0) | (b ? 2 : 0) | (c ? 4 : 0);
    const baris = (ok: boolean, t: string, d: string, i: number) => `<li class="${ok ? 'ok' : ''}" style="--i:${i}">${gbr('pahala', 42, ok ? 'cap' : 'cap hampa')}<span>${t}<small>${d}</small></span></li>`;
    if (!a) {
      this.isi('tengah', `<article class="surat gagal"><header><b>LAPORAN KEJADIAN</b><span>Tugas ${n + 1}</span></header><h2>Suci pulang dulu</h2><p>${kena ? GAGAL[kena] : 'Besok dicoba lagi.'}</p>
        <p class="kecil">${l.bos && sim.apes ? `Si Apes tinggal ${sim.apes.hp} kali pukul.` : `Sudah ${Math.min(99, Math.round((sim.x / sim.len) * 100))}% jalan. Malaikat magang dilarang menangis di jam kerja.`}</p>${tombol('ulang', 'Coba lagi', 'besar', String(n))}${tombol('tugas', 'Kartu absen', 'kuning')}</article>`);
      return;
    }
    const pahala = l.bos ? (c ? 'Lecet paling banyak sekali' : 'Lecetnya lebih dari sekali') : `${sim.pahala} dari ${sim.total}${sim.mepet ? `, plus ${sim.mepet} kali mepet` : ''}`;
    this.isi('tengah', `<article class="surat lulus"><header><b>LAPORAN TUGAS</b><span>No. ${no(n + 1)}/MGG/LNGT</span></header><h2>${bit === 7 ? 'Sempurna!' : 'Sampai tujuan'}</h2>
      <ol class="nilai">${baris(a, 'Sampai', l.tempat, 0)}${baris(b, 'Tanpa lecet', b ? 'Mulus dari ujung ke ujung' : `Lecet ${sim.lecet} kali`, 1)}${baris(c, l.bos ? 'Tahan banting' : 'Pahala cukup', pahala, 2)}</ol>
      <p class="kabar"><b>Kabar wawancara:</b> ${l.hasil}</p>${baru > 0 ? `<p class="dulu">${baru} baju baru di lemari</p>` : ''}
      ${terakhir ? tombol('tamat', 'Baca surat terakhir', 'besar') : tombol('surat', 'Tugas berikutnya', 'besar', String(n + 1))}<div class="sebaris">${tombol('ulang', 'Ulangi', 'kuning', String(n))}${tombol('tugas', 'Kartu absen', 'biru')}</div></article>`);
  }
  hasilLembur(m: number, rekor: number, baru: boolean, kena: Haz | null): void {
    this.isi('tengah', `<article class="surat"><header><b>SLIP LEMBUR</b><span>dibayar pahala</span></header><h2>${m} meter</h2><p>${kena ? GAGAL[kena] : ''}</p><p class="dulu">${baru ? 'Rekor baru!' : `Rekor ${rekor} meter`}</p>${tombol('lembur', 'Lembur lagi', 'besar')}${tombol('judul', 'Pulang', 'kuning')}</article>`);
  }
  jeda(s: Simpanan, n: number): void { this.isi('tengah', `<article class="surat"><h2>Istirahat</h2><p>Suci berhenti di tengah langkah. Kakinya mulai pegal.</p>
    <dl><dt>Usap benda</dt><dd>bendanya terbang</dd><dt>Suci ke atas</dt><dd>melompat</dd><dt>Suci ke kiri</dt><dd>menahan langkah</dd><dt>Suci ke kanan</dt><dd>lari sebentar</dd></dl>${tombol('teruskan', 'Teruskan', 'besar')}<div class="sebaris">${tombol(n < 0 ? 'lembur' : 'ulang', 'Ulang dari awal', 'kuning', String(n))}${tombol('judul', 'Pulang', 'biru')}</div><div class="sebaris kecil">${this.saklar(s)}</div></article>`); }
  lemari(s: Simpanan): void {
    const total = s.bintang.reduce((a, b) => a + hitung(b), 0), p = BAJU.find((b) => b.id === s.baju)!;
    this.isi('bawah', `<article class="lemari">${tutup()}<header><h2>${p.nama}</h2><p>${p.ket}</p><b class="label">${p.efek}</b></header><div class="rak">
      ${BAJU.map((b) => { const buka = total >= b.butuh; return `<button data-aksi="baju" data-n="${b.id}" class="${b.id === s.baju ? 'pilih' : ''}" ${buka ? '' : 'disabled'} aria-label="${b.nama}${buka ? '' : `, butuh ${b.butuh} bintang`}">${gbr(`suci_badan_${b.id}`, 74)}${buka ? '' : `<span>${b.butuh}${gbr('pahala', 18)}</span>`}</button>`; }).join('')}</div></article>`);
  }
  tamat(total: number): void {
    this.isi('bawah tamat', `<article class="surat lulus"><header><b>KANTOR PUSAT LANGIT</b><span>surat terakhir</span></header><h2>Masa magang selesai</h2>
      <p>Suci Maharani resmi menjadi <b>Management Trainee</b>. Saudara Zainul diangkat menjadi malaikat tetap. Halo aslinya masih dipesan, mohon sabar.</p><p class="kecil">"Dari tadi kok anginnya enak, ya," kata Suci.</p>
      <p class="dulu">${total} dari 36 bintang</p>${tombol('judul', 'Tutup tirai', 'besar')}</article>`);
  }

  // ---------- papan selama bermain ----------
  hudMulai(sim: Sim, judul: string): void {
    this.hatiLama = -1; this.napasLama = ''; this.maju = -1; this.info = '';
    this.hud.innerHTML = `<button class="jeda" data-aksi="jeda" aria-label="Jeda"><i></i><i></i></button><div class="papan"><div class="atas"><span class="hati"></span><span class="info"></span></div>
      <div class="napas" role="img" aria-label="Napas"><b>NAPAS</b>${'<i><u></u></i>'.repeat(5)}</div><div class="jalur"><s></s><span>${gbr('suci_normal', 34)}</span>${sim.apes ? '' : gbr('pintu', 34, 'pintu')}<em>${judul}</em></div></div>`;
    this.hud.className = 'ada';
  }
  hudSelesai(): void { this.hud.className = ''; this.tip(null); }
  hudUrus(sim: Sim, lembur: boolean): void {
    if (sim.hati !== this.hatiLama) { const turun = this.hatiLama > sim.hati; this.hatiLama = sim.hati; const h = this.hud.querySelector('.hati')!; h.innerHTML = Array.from({ length: sim.hatiMaks }, (_, i) => gbr('hati', 30, i < sim.hati ? '' : 'hampa')).join(''); h.classList.toggle('goyang', false); if (turun) { void (h as HTMLElement).offsetWidth; h.classList.add('goyang'); } }
    const isi = Math.round(sim.napas * 50), kunci = `${isi}${sim.pusing > 0}`;
    if (kunci !== this.napasLama) { this.napasLama = kunci; const n = this.hud.querySelector('.napas')!; n.classList.toggle('pusing', sim.pusing > 0); n.querySelectorAll<HTMLElement>('u').forEach((u, i) => { const v = Math.max(0, Math.min(1, isi / 10 - i)); u.style.transform = `scaleX(${v})`; u.parentElement!.classList.toggle('penuh', v >= 1); }); }
    const m = sim.apes ? (5 - sim.apes.hp) / 5 : lembur ? (sim.x % 100) / 100 : Math.min(1, sim.x / sim.len), r = Math.round(m * 200);
    if (r !== this.maju) { this.maju = r; (this.hud.querySelector('.jalur') as HTMLElement).style.setProperty('--m', String(r / 200)); }
    const info = sim.apes ? (sim.apes.tamat ? 'Si Apes tumbang' : `Si Apes ${'●'.repeat(sim.apes.hp)}${'○'.repeat(5 - sim.apes.hp)}`) : lembur ? `${Math.floor(sim.x)} m` : `${sim.pahala + sim.mepet}/${Math.ceil(sim.total * 0.8)}`;
    if (info !== this.info) { this.info = info; const el = this.hud.querySelector('.info')!; el.classList.toggle('cukup', !sim.apes && !lembur && sim.pahala + sim.mepet >= sim.total * 0.8); el.innerHTML = sim.apes || lembur ? info : `${gbr('pahala', 28)}${info}`; }
  }
  tip(t: string | null): void { if ((this.tips.textContent || null) === t && this.tips.classList.contains('ada') === !!t) return; if (t) this.tips.textContent = t; this.tips.classList.toggle('ada', !!t); }
}
