// Dua belas surat tugas + mode lembur. Angka di samping rintangan = jarak (meter) dari rintangan sebelumnya.
// Author : Zainul - Engineer PT. Elmecon Multikencana
import type { Denah, Haz, Item, Sim } from './sim';

export interface Level {
  /** tempat wawancara */ tempat: string;
  posisi: string;
  /** isi surat tugas */ surat: string;
  /** kabar setelah wawancara */ hasil: string;
  /** petunjuk di dalam permainan, dikaitkan dengan rintangan ke-n */ tips?: Record<number, string>;
  dunia: 0 | 1 | 2 | 3;
  speed: number;
  isi: [Haz, number][];
  bos?: boolean;
}

export const LEVEL: Level[] = [
  { tempat: 'Toko Kue Bu Lurah', posisi: 'Kasir', dunia: 0, speed: 1.4,
    surat: 'Antar Suci Maharani ke wawancara pertamanya. Utuh, kering, tidak benjol. Alat kerja: napas Anda sendiri.',
    hasil: 'Yang dicari kasir yang tidak doyan kue. Suci jujur di pertanyaan kedua.',
    tips: { 0: 'Usap kucingnya ke samping!', 1: 'Pot jatuh! Usap ke samping!', 2: 'Lagi!' },
    isi: [['kucing', 8], ['pot', 7.5], ['pot', 6.5], ['kucing', 6], ['pot', 6]] },
  { tempat: 'Bimbel Cerdas Kilat', posisi: 'Admin', dunia: 0, speed: 1.4,
    surat: 'Semalam hujan. Jalannya berlubang, anggarannya juga. Angkat orangnya bila perlu.',
    hasil: 'Cerdas, dan betul-betul kilat: bimbelnya sudah tutup waktu Suci duduk.',
    tips: { 0: 'Usap Suci ke ATAS!', 1: 'Ke atas lagi!' },
    isi: [['genangan', 8], ['genangan', 6.5], ['pisang', 6], ['got', 6.5], ['pot', 5.5], ['got', 6.5]] },
  { tempat: 'Laundry Sekejap', posisi: 'Juru Lipat', dunia: 0, speed: 1.45,
    surat: 'Ada awan mendung yang naksir Suci dan terus membuntuti. Mohon ditegur dengan sopan.',
    hasil: 'Suci bisa melipat seprai karet. Pewawancaranya tersinggung, dia sendiri 20 tahun tidak pernah bisa.',
    tips: { 0: 'Usir awannya sebelum hujan!' },
    isi: [['awan', 7], ['kucing', 7.5], ['genangan', 5.5], ['pot', 5.5], ['awan', 6.5], ['pisang', 7], ['got', 5.5]] },
  { tempat: 'Kantor Kelurahan', posisi: 'Petugas Fotokopi', dunia: 0, speed: 1.5,
    surat: 'Anak gang sedang latihan sepak bola. Gawangnya: Suci.',
    hasil: 'Yang lolos seleksi mesin fotokopinya. Katanya lebih hangat.',
    tips: { 0: 'Tiup balik bolanya!' },
    isi: [['bola', 8], ['pot', 6], ['bola', 6], ['genangan', 5.5], ['kucing', 5], ['awan', 6], ['bola', 7], ['got', 5.5]] },
  { tempat: 'CV Ayam Jago', posisi: 'Staf Gudang', dunia: 1, speed: 1.5,
    surat: 'Rute lewat pasar. Titik rawan: gerobak bakso. Suci belum sarapan, dan Anda tahu artinya.',
    hasil: 'Direkturnya ayam betulan. Suci ditanya visi misi, dia jawab, direkturnya tidur.',
    tips: { 0: 'Tiup baunya sebelum Suci khilaf!' },
    isi: [['bakso', 8], ['pisang', 6], ['pot', 5.5], ['bakso', 6.5], ['bola', 6], ['genangan', 5.5], ['pot', 5.5]] },
  { tempat: 'Toko Emas Dua Gram', posisi: 'Pramuniaga', dunia: 1, speed: 1.55,
    surat: 'Musim durian. Durian berat, jadi satu tiupan hanya membuatnya berpikir ulang. Tiup dua kali.',
    hasil: 'Tokonya dua gram, gajinya setengah gram. Suci menawar, malah dia yang disuruh bayar.',
    tips: { 0: 'Durian! Tiup DUA kali!' },
    isi: [['durian', 8], ['kucing', 6], ['got', 5], ['durian', 6.5], ['awan', 6], ['bakso', 7], ['pisang', 5.5], ['durian', 6]] },
  { tempat: 'Koperasi Simpan Saja', posisi: 'Bendahara', dunia: 1, speed: 1.55,
    surat: 'Warga lantai 9 pindahan. Pianonya dititipkan lewat jendela. Piano tidak bisa ditiup. Suci bisa.',
    hasil: 'Bisa simpan, tidak bisa pinjam, tidak bisa digaji. Namanya sudah jujur dari awal.',
    tips: { 0: 'PIANO! Usap Suci ke BELAKANG!' },
    isi: [['piano', 8], ['pot', 6.5], ['genangan', 5], ['piano', 7], ['bola', 6], ['kucing', 5], ['durian', 6], ['got', 5.5]] },
  { tempat: 'Radio Pasar FM', posisi: 'Penyiar Subuh', dunia: 1, speed: 1.6,
    surat: 'Hari pasaran. Semua yang bisa jatuh, akan jatuh. Semangat.',
    hasil: 'Siaran percobaan lancar. Pendengarnya satu, dan itu Anda.',
    isi: [['pisang', 7], ['pot', 5], ['bakso', 6], ['durian', 6], ['genangan', 5], ['awan', 6], ['piano', 7], ['bola', 5.5], ['got', 5], ['pot', 5]] },
  { tempat: 'PT Maju Dikit', posisi: 'Staf Umum', dunia: 2, speed: 1.65,
    surat: 'Masuk kota. Gedungnya tinggi, jadi barang jatuh dari tempat yang lebih tinggi juga.',
    hasil: '"Maju dikit, Mbak. Dikit lagi. Ya, stop." Pintu keluarnya di situ.',
    isi: [['pot', 7], ['got', 5], ['pot', 4.8], ['bola', 5.5], ['piano', 6.5], ['kucing', 5], ['durian', 5.5], ['genangan', 5], ['awan', 5.5], ['pisang', 6]] },
  { tempat: 'Bank Mikir', posisi: 'Teller', dunia: 2, speed: 1.7,
    surat: 'Dapat info: Si Apes, gumpalan nasib buruk, mulai mengikuti kasus ini. Hati-hati.',
    hasil: '"Kami mikir-mikir dulu, ya." Sampai sekarang masih mikir.',
    isi: [['bola', 7], ['durian', 5.5], ['got', 5], ['awan', 5.5], ['pot', 5.5], ['bakso', 5.5], ['piano', 6.5], ['genangan', 5], ['pot', 4.8], ['bola', 5.2], ['kucing', 4.6]] },
  { tempat: 'Startup Rintis Terus', posisi: 'Apa Saja', dunia: 2, speed: 1.75,
    surat: 'Ini wawancara yang nyaris beneran. Jangan sampai ada satu helai rambut yang salah.',
    hasil: 'Gajinya pengalaman. Bonus akhir tahunnya pengalaman lagi. Suci pamit, meja pingpongnya bagus.',
    isi: [['got', 7], ['pot', 4.8], ['piano', 6.5], ['pisang', 4.8], ['durian', 5.5], ['genangan', 5], ['bola', 5], ['awan', 5.5], ['got', 5.5], ['pot', 4.8], ['bakso', 5.5], ['durian', 5.5], ['kucing', 4.8]] },
  { tempat: 'Program Management Trainee', posisi: 'Peserta MT', dunia: 3, speed: 1.6, bos: true,
    surat: 'Ini dia. Si Apes menunggu di depan gedungnya. Apa pun yang dia lempar, kembalikan ke pengirim.',
    hasil: 'DITERIMA. Suci menangis, satpam menangis, Anda menangis. Yang tidak menangis cuma mesin absen.',
    tips: { 0: 'Tiup balik ke Si Apes!' }, isi: [] },
];

/** Taburan pahala di antara rintangan. Yang tinggi harus disambar Zainul, yang di atas lubang didapat sambil terbang. */
function pahala(out: Item[], k: Haz, dari: number, x: number, n: number): void {
  const tengah = dari + (x - dari) * 0.42;
  if (k === 'genangan' || k === 'got') for (const [dx, y] of [[-0.55, 3.15], [0.15, 3.6], [0.85, 3.3]]) out.push({ k: 'pahala', x: x + dx, y });
  else if (n % 3 === 0) for (const dx of [-0.7, 0, 0.7]) out.push({ k: 'pahala', x: tengah + dx, y: 1.35 });
  else if (n % 3 === 1) for (const dx of [-0.75, 0, 0.75]) out.push({ k: 'pahala', x: tengah + dx, y: 4.45 + dx * 0.35 });
  else for (const [dx, y] of [[-0.6, 1.35], [0.1, 1.35], [0.75, 4.4], [1.45, 4.7]]) out.push({ k: 'pahala', x: tengah + dx - 0.3, y });
}

export function denah(l: Level): Denah {
  if (l.bos) return { items: [], len: 1e9, speed: l.speed, bos: true };
  const items: Item[] = [];
  let x = 0;
  l.isi.forEach(([k, gap], i) => { const dari = x; x += gap; items.push({ k, x }); pahala(items, k, dari + (i === 0 ? 2 : 0.8), x, i); });
  return { items, len: x + 5.5, speed: l.speed };
}

/** Lembur: potongan jalan tak berujung, makin jauh makin rapat. */
export class Lembur {
  x = 4; n = 0;
  private last: Haz | null = null;
  private readonly acak: () => number;
  constructor(acak: () => number) { this.acak = acak; }
  lanjut(sampai: number): Item[] {
    const out: Item[] = [];
    while (this.x < sampai) {
      const lv = Math.min(1, this.n / 45);
      const kolam: Haz[] = ['kucing', 'pot', 'pisang', 'genangan'];
      if (this.n > 3) kolam.push('bola', 'got', 'awan');
      if (this.n > 8) kolam.push('durian', 'bakso');
      if (this.n > 13) kolam.push('piano', 'durian', 'pot');
      let k = kolam[Math.floor(this.acak() * kolam.length)];
      if (k === this.last) k = kolam[(kolam.indexOf(k) + 1) % kolam.length];
      const berat = (h: Haz | null) => h === 'piano' || h === 'awan' || h === 'bakso';
      const dari = this.x;
      // setelah 20 rintangan, kadang datang berpasangan
      const rapat = this.n > 20 && !berat(k) && !berat(this.last) && this.acak() < 0.28;
      this.x += rapat ? 3.4 : 6.6 - lv * 1.7 + (berat(k) || berat(this.last) ? 1.2 : 0);
      out.push({ k, x: this.x });
      if (!rapat) pahala(out, k, dari + 0.8, this.x, this.n);
      this.last = k; this.n++;
    }
    return out;
  }
  /** Dipanggil tiap langkah: menyambung jalan dan mempercepat Suci sedikit demi sedikit. */
  urus(s: Sim): Item[] {
    s.speed = 1.5 + 0.95 * Math.min(1, s.x / 420);
    if (this.x >= s.x + 16) return [];
    const baru = this.lanjut(s.x + 24);
    for (const i of baru) s.tambah(i);
    return baru;
  }
}

/** Pengacak dengan benih (mulberry32): benih sama, hasil sama. */
export function acakDari(seed: number): () => number {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
