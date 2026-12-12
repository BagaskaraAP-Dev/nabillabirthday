# nabillabirthday

Website ucapan ulang tahun untuk Nabilla, dibuat untuk dibuka di HP lewat link atau scan QR. Isinya HTML, CSS, dan JavaScript biasa ditambah Three.js yang sudah disimpan di `vendor/`, jadi tidak perlu proses build.

## Alur halaman

1. Pembuka berupa kotak kado 3D. Saat diketuk, musik menyala, kotak bergoyang, tutupnya terlempar, lalu konfeti dan balon keluar.
2. Isi kado (kue, dua foto, surat, dan kotak love) naik keluar dari dalam kotak. Ucapan "Selamat Ulang Tahun, Nabilla" muncul di atas kotak, lalu tombol Lanjut di bawahnya.
3. Meja kue 3D. Semua isi kado ada di meja ini:
   - Kue 3 tingkat. Ketuk untuk meniup lilin, lalu potong dan ambil potongannya (8 potong). Kue hanya berputar kalau digeser.
   - Lima foto berbingkai hati. Ketuk foto untuk melihatnya lebih besar.
   - Amplop surat. Saat diketuk, amplop terbuka, kertas keluar, lalu surat tampil di kertas bergaris.
   - Kotak love pink. Saat diketuk, tutupnya terbuka dan muncul dua pilihan hadiah: Beli Sancha atau Nonton di Bioskop. Setelah memilih, halaman pindah ke link DANA. Di HP, link DANA membuka aplikasi DANA.
   - Radio pink. Saat diketuk, Kotak Lagu terbuka: lagu yang sedang diputar, tombol sebelumnya, putar/jeda, dan berikutnya, daftar 14 lagu, dan lirik. Layar radio di meja menampilkan judul lagu, dan not balok melayang selama lagu diputar.

Menu Surat, Foto, dan Hadiah (di atas untuk laptop, di bawah untuk HP) membuka bagian yang sama. Tombol Lagu membuka Kotak Lagu, dan tombol Kado memutar ulang pembukanya.

Lagu pertama (Happy Birthday) diputar otomatis saat kado diketuk. Setelah satu lagu selesai, lagu berikutnya diputar.

## Mengisi konten

Semua teks dan link ada di `config.js`:

- `letterParagraphs`: isi surat. Satu paragraf ditulis sebagai satu teks di dalam tanda kutip.
- `gift.danaUrl`: link DANA untuk kedua pilihan hadiah. Kalau tiap pilihan punya link sendiri, isi `url` di `gift.options`.
- `photos`: path foto di folder `picture/`. `focus` mengatur bagian foto yang tampil di bingkai hati.
- `music.playlist`: daftar lagu. Taruh file lagu di `assets/audio/` dengan nama persis seperti `src` masing-masing lagu (lihat tabel di bawah). Lagu yang filenya belum ada tetap tampil di daftar, dan saat dipilih muncul pesan bahwa filenya belum ada.
- `lyrics` di tiap lagu: tempel liriknya di antara tanda backtick. Teks biasa tampil apa adanya. Format LRC (`[00:12.50] baris lirik`) membuat baris yang sedang dinyanyikan ikut menyala. Kalau kosong, tab Lirik menampilkan tombol untuk mencari liriknya.
- `logo: "birthday"` di lagu pertama memakai logo Happy Birthday bawaan. Isi dengan path gambar kalau mau pakai logo sendiri.
- `cakeCut`: teks saat kue dipotong dan diambil.

### Nama file lagu

| No | Lagu | File |
|---|---|---|
| 1 | Happy Birthday | `assets/audio/01-happy-birthday.mp3` |
| 2 | 400 Years (BOYNEXTDOOR) | `assets/audio/02-400-years.mp3` |
| 3 | ADIOS! (BOYNEXTDOOR) | `assets/audio/03-adios.mp3` |
| 4 | Serenade (BOYNEXTDOOR) | `assets/audio/04-serenade.mp3` |
| 5 | Iris (Goo Goo Dolls) | `assets/audio/05-iris.mp3` |
| 6 | Bare Minimum | `assets/audio/06-bare-minimum.mp3` |
| 7 | Daylight (Taylor Swift) | `assets/audio/07-daylight.mp3` |
| 8 | Treat You Better (Shawn Mendes) | `assets/audio/08-treat-you-better.mp3` |
| 9 | About You (The 1975) | `assets/audio/09-about-you.mp3` |
| 10 | I Love You So (The Walters) | `assets/audio/10-i-love-you-so.mp3` |
| 11 | Merry Christmas, Please Don't Call (Bleachers) | `assets/audio/11-merry-christmas-please-dont-call.mp3` |
| 12 | What If I Call (Merry Christmas, I Miss You) (Alex Crichton) | `assets/audio/12-what-if-i-call.mp3` |
| 13 | To the Bone (Pamungkas) | `assets/audio/13-to-the-bone.mp3` |
| 14 | Multo (Cup of Joe) | `assets/audio/14-multo.mp3` |

## Menjalankan di komputer

Buka lewat server lokal, karena foto di meja 3D tidak bisa dimuat dari `file://`:

```bash
python -m http.server 5500
```

Lalu buka http://localhost:5500/.

## Publikasi

GitHub Pages dari branch `main`: https://bagaskaraap-dev.github.io/nabillabirthday/
