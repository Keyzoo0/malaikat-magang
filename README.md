# Malaikat Magang

Author : Zainul - Engineer PT. Elmecon Multikencana

**Main di sini: https://malaikat-magang.expo.app** (HP atau laptop, gratis, tanpa pasang aplikasi)

![Tiga cuplikan permainan](docs/main.webp)

Zainul diterima sebagai malaikat magang di Kantor Pusat Langit. Kliennya Suci Maharani, pencari kerja. Suci jalan terus ke tempat wawancara dan tidak sadar ada pot jatuh, kucing tidur, awan bucin, sampai piano titipan dari lantai 9. Modal Zainul cuma napas sendiri.

## Cara main

Semua gerakan adalah tiupan angin. Usap layarnya, atau pakai tombol panah di laptop.

| Usapan | Yang terjadi |
| --- | --- |
| Usap benda ke samping | Benda terbang. Durian perlu dua kali. |
| Usap Suci ke atas | Suci melompati got dan genangan |
| Usap Suci ke belakang | Suci berhenti sebentar, misalnya saat ada piano |
| Usap Suci ke depan | Suci lari sebentar |

- Napas ada lima kotak dan terisi sendiri. Kalau habis, Zainul ngos-ngosan.
- Menyelamatkan Suci di detik terakhir disebut **MEPET** dan napas kembali sebagian.
- Ada 12 tugas di 4 tempat. Tugas terakhir melawan Si Apes: tiup balik semua yang dia lempar.
- Tiap tugas punya tiga bintang: sampai, tanpa lecet, dan pahala cukup.
- Bintang membuka baju Suci. Sebagian baju mengubah cara main, misalnya daster terbang lebih tinggi.
- Mode Lembur tidak ada habisnya dan makin cepat.

## Gaya gambar

Panggungnya meniru lembar boneka kertas bongkar-pasang tahun 90-an: tepi putih bekas guntingan, titik raster cetakan murah, kancing di sendi, dan benang yang menggantung semuanya. Latarnya berdiri seperti buku pop-up saat kamera mendekat. Boneka bergerak 12 gambar per detik supaya terasa seperti stop-motion, sedangkan perpindahannya tetap mulus.

![Lembar boneka kertas](public/boneka.webp)

Semua gambar dibuat dari kode SVG di folder `art/`, dan semua suara dan musik dibuat langsung di browser di `src/audio.ts`. Tidak ada aset dari paket jadi.

## Teknologi

- Three.js 0.187 (WebGL 2) untuk panggung 3D, lampu, dan bayangan antar kertas
- TypeScript dan Vite
- WebAudio untuk musik dan efek suara
- Huruf Chango dan Mali (lisensi OFL) lewat Fontsource

## Menjalankan sendiri

Perlu Node.js 24 ke atas. Pemeriksaan otomatis juga perlu Google Chrome atau Edge.

```bash
npm install
npm run dev        # http://localhost:8091
npm run build      # hasil di folder dist
```

Perintah lain:

| Perintah | Guna |
| --- | --- |
| `npm test` | Menguji mesin permainan: semua rintangan, baju, dan level |
| `npm run art` | Mencetak ulang lembar gambar dari SVG |
| `npm run ikon` | Mencetak ikon dan gambar pratinjau (server dev harus jalan) |
| `npm run cek:layar` | Membuka semua layar dan mencari teks terpotong atau tombol kekecilan |
| `npm run cek:sentuh` | Main dua level dengan sentuhan sungguhan, CPU diperlambat 4 kali |
| `npm run cek:suara` | Mengukur keras semua suara tanpa speaker |
| `npm run deploy` | Build lalu kirim ke EAS Hosting (perlu `eas login`) |

## Isi folder

| Folder | Isi |
| --- | --- |
| `art/` | Sumber gambar SVG: tokoh, benda, latar |
| `src/sim.ts`, `src/level.ts` | Aturan main dan 12 level, tanpa kode tampilan |
| `src/stage.ts`, `src/world.ts`, `src/puppets.ts`, `src/fx.ts` | Panggung, latar, boneka, efek |
| `src/ui.ts`, `src/gaya.css` | Surat tugas, kartu absen, lemari baju, papan napas |
| `src/audio.ts` | Musik dan efek suara |
| `tests/`, `tools/` | Pengujian dan alat bantu |

Data permainan (bintang, baju, rekor) hanya disimpan di browser pemain.
