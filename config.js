/**
 * Konfigurasi Konten Website Ulang Tahun (Ivory & Powder Blue)
 * Ubah teks dan lokasi foto di file ini tanpa perlu menyentuh kode HTML/CSS.
 */
window.BIRTHDAY_CONFIG = {
  // Identitas penerima dan pengirim (ganti dengan nama asli)
  recipientName: "Nabilla",
  senderName: "mooncrust.my.id",
  birthdayDate: "13 Desember 2026",

  // Teks singkat di amplop pembuka
  envelopeSubtitle: "Sebuah surat kecil untuk Nabilla",
  envelopeHint: "Geser amplop untuk memutar. Pastikan volume aktif, lalu ketuk amplop untuk membuka.",
  cardPreviewTitle: "Selamat Ulang Tahun",

  // Halaman 2 setelah amplop terbuka: hanya ucapan + nama penerima, lalu tombol Lanjut
  greetingTitle: "Selamat Ulang Tahun,",
  greetingButton: "Lanjut",

  // Halaman 2: "Ada sesuatu nih buat kamu" + Kue Ulang Tahun 3D Berdiri
  heroTitle: "Ada sesuatu nih buat kamu",
  heroSubtitle: "Selamat Ulang Tahun, Nabilla",
  heroLead:
    "Pejamkan mata, buat satu harapan, lalu ketuk kuenya untuk meniup semua lilin. Setelah itu potong kuenya dan ambil potongan pertama.",
  cakeHint: "Geser ke samping untuk memutar kue, ketuk kuenya untuk meniup lilin.",
  cakeWishTitle: "Aamiin, selamat bertambah usia!",
  cakeWishText:
    "Semoga semua harapan baik yang baru saja kamu bisikkan pelan-pelan dikabulkan satu per satu tahun ini.",

  // Potong kue dan ambil potongan (muncul setelah lilin ditiup).
  // Tingkat paling atas kue dipotong jadi 8 potong.
  cakeCut: {
    afterBlowHint: "Lilinnya sudah padam. Sekarang potong kuenya.",
    cuttingHint: "Kuenya lagi dipotong, tunggu sebentar.",
    servedHint: "Potongannya sudah di piring. Ketuk kuenya atau tombol Ambil Kuenya.",
    firstSliceTitle: "Potongan pertama buat kamu",
    firstSliceText: "Yang ulang tahun selalu dapat potongan pertama. Ambil sebelum direbut yang lain.",
    nextSliceTitle: "Satu potong lagi sudah siap",
    nextSliceText: "Nambah boleh, hari ini kan hari kamu.",
    takenTitle: "Selamat menikmati!",
    emptyTitle: "Tingkat paling atas sudah habis"
  },

  // Halaman 3: Tumpukan Kertas Surat yang Bisa Digeser-Geser (Swipe / Drag)
  // Kamu bisa menambah, mengubah, atau mengurangi lembar kertas di bawah ini.
  letterDeckTitle: "Pesan Kecil di Atas Kertas",
  letterDeckHint: "Geser kertas ke kiri atau kanan untuk membaca lembar berikutnya.",
  letterPages: [
    {
      badge: "Lembar 1",
      heading: "Untuk Nabilla,",
      body: "[Paragraf 1: Tulis pembuka ucapan ulang tahun dan rasa syukurmu mengenal dia di sini.]"
    },
    {
      badge: "Lembar 2",
      heading: "Kenangan yang Selalu Diingat",
      body: "[Paragraf 2: Ceritakan satu atau dua momen paling berkesan yang pernah kalian lewati bersama.]"
    },
    {
      badge: "Lembar 3",
      heading: "Doa untuk Usia Barumu",
      body: "[Paragraf 3: Tulis doa dan harapan terbaikmu untuk kesehatan, kebahagiaan, dan rencana dia di tahun ini.]"
    },
    {
      badge: "Lembar 4",
      heading: "Penutup Hangat",
      body: "[Paragraf 4: Pesan penutup singkat yang hangat sebelum dia melanjutkan melihat hadiah Sancha dan foto-foto kenangan.]",
      isSignature: true
    }
  ],
  letterClosing: "Dengan hangat,",

  // Hadiah Link DANA untuk beli Sancha
  // Cara pasang link hadiah:
  // Isi `danaUrl` dengan link DANA Kaget atau link hadiah DANA kamu, contoh:
  // danaUrl: "https://link.dana.id/kaget?c=..."
  gift: {
    eyebrow: "Traktiran Kecil Ulang Tahun",
    title: "Hadiah DANA buat Beli Sancha",
    description:
      "Biar hari spesialmu makin segar dan manis, ada sedikit traktiran lewat DANA khusus buat kamu beli Sancha favoritmu.",
    buttonLabel: "Ambil Hadiah DANA",
    danaUrl: "",
    note: "Ganti link DANA di file config.js sebelum dibagikan."
  },

  // Bagian Galeri Foto
  galleryTitle: "Potongan Kenangan",
  gallerySubtitle: "Ketuk bingkai hati mana saja untuk melihat foto lebih besar.",

  // Pengaturan lagu latar (otomatis diputar saat amplop diketuk jika `src` sudah diisi)
  // Cara pasang lagu:
  // 1. Taruh file lagu (.mp3) di folder `assets/audio/` (misal: lagu-ultah.mp3)
  // 2. Isi `src` di bawah, contoh: src: "assets/audio/lagu-ultah.mp3"
  music: {
    src: "",
    title: "[Judul Lagu]",
    autoplayOnOpen: true
  },

  // 5 Foto berbingkai hati (tampil di galeri Potongan Kenangan)
  // Cara pasang foto asli:
  // 1. Taruh foto di folder `assets/photos/` (misal: foto-1.jpg sampai foto-5.jpg)
  // 2. Isi nilai `src` di bawah, contoh: src: "assets/photos/foto-1.jpg"
  // Selama `src` masih kosong (""), tampilan menampilkan placeholder jujur yang rapi.
  photos: [
    {
      id: 1,
      src: "",
      placeholderLabel: "[Foto 1]",
      caption: "[Keterangan singkat momen 1]",
      alt: "Foto kenangan 1"
    },
    {
      id: 2,
      src: "",
      placeholderLabel: "[Foto 2]",
      caption: "[Keterangan singkat momen 2]",
      alt: "Foto kenangan 2"
    },
    {
      id: 3,
      src: "",
      placeholderLabel: "[Foto 3]",
      caption: "[Keterangan singkat momen 3]",
      alt: "Foto kenangan 3"
    },
    {
      id: 4,
      src: "",
      placeholderLabel: "[Foto 4]",
      caption: "[Keterangan singkat momen 4]",
      alt: "Foto kenangan 4"
    },
    {
      id: 5,
      src: "",
      placeholderLabel: "[Foto 5]",
      caption: "[Keterangan singkat momen 5]",
      alt: "Foto kenangan 5"
    }
  ]
};
