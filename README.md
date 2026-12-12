# birtdayforyou

Website ucapan ulang tahun interaktif bertema **Ivory & Powder Blue** dengan aksen **Hati Merah**, dirancang ramah HP (mobile-first) untuk dibuka lewat scan QR code.

## Fitur Utama

1. **Amplop 3D Putih Interaktif (6 Sisi)**: Amplop kertas putih 3D berhati merah yang bisa dipegang, digeser, dan dibolak-balik 360 derajat (lengkap dengan perangko dan blok alamat di sisi belakang). Putarannya dibuat berat supaya tidak licin. Saat diketuk, musik latar menyala, kartu ucapan naik dari amplop, lalu muncul halaman berisi tulisan "Selamat Ulang Tahun" dan nama penerima, dengan tombol Lanjut ke halaman kue.
2. **Meja Kue 3D (Three.js WebGL)**: Kue 3 tingkat di atas cake stand yang hanya berputar kalau digeser, ditemani 4 cupcake, menara macaron, kue stroberi, kado, balon, dan bendera. Setelah lilin ditiup, tingkat paling atas bisa dipotong: pisau memotong, spatula memindahkan potongan ke piring, lalu potongan diambil lewat tombol Ambil Kuenya. Ada 8 potong, dan tombol Ulangi dari Lilin mengembalikan kue seperti semula.
3. **Tumpukan Kertas Surat Geser (Swipeable Paper Deck)**: Lembar-lembar pesan ulang tahun bergaya kertas surat Ivory yang bisa digeser ke kiri atau kanan.
4. **Kartu Hadiah DANA Sancha & Galeri Foto Hati**: Kartu voucher traktiran dengan tautan DANA serta galeri foto berbingkai hati lengkap dengan modal pratinjau.

## Cara Mengisi Konten Asli Nanti

1. Buka `config.js` lalu ganti nama penerima, nama pengirim, tanggal, isi lembar kertas surat (`letterPages`), dan link DANA (`gift.danaUrl`). Teks saat potong dan ambil kue ada di bagian `cakeCut`.
2. Masukkan foto-foto ke folder `assets/photos/` lalu isi path file fotonya pada bagian `photos` di `config.js`.
3. Masukkan file lagu `.mp3` ke folder `assets/audio/` lalu isi `music.src` di `config.js`.
4. Simpan perubahan, lalu jalankan:
   ```bash
   git add .
   git commit -m "Update foto, lagu, dan pesan ulang tahun"
   git push
   ```
