/**
 * Konfigurasi Konten Website Ulang Tahun (Ivory & Powder Blue)
 * Ubah teks dan lokasi foto di file ini tanpa perlu menyentuh kode HTML/CSS.
 */
window.BIRTHDAY_CONFIG = {
  // Identitas penerima dan pengirim (ganti dengan nama asli)
  recipientName: "Nabilla",
  senderName: "mooncrust.my.id",
  birthdayDate: "13 Desember 2026",

  // Teks di layar pembuka kotak kado
  openingTitle: "Ada kado kecil buat Nabilla",
  openingHint: "Pastikan volume aktif, lalu ketuk kadonya.",

  // Halaman 2 setelah kado terbuka: hanya ucapan + nama penerima, lalu tombol Lanjut
  greetingTitle: "Selamat Ulang Tahun,",
  greetingButton: "Lanjut",

  // Halaman 2: "Ada sesuatu nih buat kamu" + Kue Ulang Tahun 3D Berdiri
  heroTitle: "Ada sesuatu nih buat kamu",
  heroSubtitle: "Selamat Ulang Tahun, Nabilla",
  heroLead:
    "Pejamkan mata, buat satu harapan, lalu ketuk kuenya untuk meniup semua lilin. Setelah itu potong kuenya dan ambil potongan pertama.",
  cakeHint: "Ketuk kue untuk meniup lilin. Foto, surat, kotak love, dan radio di meja juga bisa diketuk.",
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

  // Surat yang terbuka saat amplop di meja diketuk.
  // Satu paragraf = satu teks di dalam tanda kutip. Tambah atau hapus paragraf sesukamu.
  letterGreeting: "Untuk Nabilla,",
  letterParagraphs: [
    "[Paragraf 1: tulis pembuka ucapan ulang tahun di sini.]",
    "[Paragraf 2: ceritakan momen yang paling kamu ingat bareng dia.]",
    "[Paragraf 3: tulis doa dan harapanmu untuk usia barunya.]",
    "[Paragraf 4: pesan penutup singkat.]"
  ],
  letterClosing: "Dengan hangat,",

  // Hadiah Link DANA untuk beli Sancha
  // Cara pasang link hadiah:
  // Isi `danaUrl` dengan link DANA Kaget atau link hadiah DANA kamu, contoh:
  // danaUrl: "https://link.dana.id/kaget?c=..."
  // Kotak love pink di meja: dua pilihan hadiah, lalu langsung dibuka di DANA.
  // Isi `danaUrl` dengan link DANA kamu (contoh: https://link.dana.id/...).
  // Kalau tiap pilihan punya link sendiri, isi `url` di pilihan itu. Kalau kosong, dipakai `danaUrl`.
  gift: {
    eyebrow: "Isi kotak love",
    title: "Mau dipakai buat apa?",
    description: "Ada sedikit traktiran buat kamu. Pilih salah satu, nanti langsung dibuka di DANA.",
    danaUrl: "",
    options: [
      {
        title: "Beli Sancha",
        description: "Buat beli Sancha, biar harinya makin segar.",
        url: ""
      },
      {
        title: "Nonton di Bioskop",
        description: "Buat tiket nonton film di bioskop, popcorn juga boleh.",
        url: ""
      }
    ],
    openingText: "Sebentar, DANA lagi dibuka...",
    fallbackText: "Kalau DANA belum terbuka, ketuk tombol Buka DANA.",
    missingLinkText: "Link DANA belum dipasang. Isi gift.danaUrl di config.js."
  },


  // Kotak lagu (radio pink di meja). Lagu pertama diputar otomatis begitu kado dibuka.
  // Taruh file lagu di folder assets/audio/ dengan nama persis seperti `src` di bawah.
  // `lyrics`: tempel liriknya di antara tanda backtick (`...`), satu baris lirik per baris.
  //   Format LRC juga bisa, contoh baris: [00:12.50] baris lirik
  //   Dengan format LRC, baris yang sedang dinyanyikan ikut menyala sesuai lagunya.
  // `logo: "birthday"` memakai logo Happy Birthday bawaan. Ganti dengan path gambar
  //   (contoh "assets/covers/happy-birthday.png") kalau mau pakai logo sendiri.
  music: {
    autoplayOnOpen: true,
    playlist: [
    {
      title: "Happy Birthday",
      artist: "Lagu pembuka",
      src: "assets/audio/01-happy-birthday.mp3",
      logo: "birthday",
      lyrics: ""
    },
    {
      title: "400 Years",
      artist: "BOYNEXTDOOR",
      src: "assets/audio/02-400-years.mp3",
      lyrics: ""
    },
    {
      title: "ADIOS!",
      artist: "BOYNEXTDOOR",
      src: "assets/audio/03-adios.mp3",
      lyrics: ""
    },
    {
      title: "Serenade",
      artist: "BOYNEXTDOOR",
      src: "assets/audio/04-serenade.mp3",
      lyrics: ""
    },
    {
      title: "Iris",
      artist: "Goo Goo Dolls",
      src: "assets/audio/05-iris.mp3",
      lyrics: ""
    },
    {
      title: "Bare Minimum",
      artist: "",
      src: "assets/audio/06-bare-minimum.mp3",
      lyrics: ""
    },
    {
      title: "Daylight",
      artist: "Taylor Swift",
      src: "assets/audio/07-daylight.mp3",
      lyrics: ""
    },
    {
      title: "Treat You Better",
      artist: "Shawn Mendes",
      src: "assets/audio/08-treat-you-better.mp3",
      lyrics: ""
    },
    {
      title: "About You",
      artist: "The 1975",
      src: "assets/audio/09-about-you.mp3",
      lyrics: ""
    },
    {
      title: "I Love You So",
      artist: "The Walters",
      src: "assets/audio/10-i-love-you-so.mp3",
      lyrics: ""
    },
    {
      title: "Merry Christmas, Please Don't Call",
      artist: "Bleachers",
      src: "assets/audio/11-merry-christmas-please-dont-call.mp3",
      lyrics: ""
    },
    {
      title: "What If I Call (Merry Christmas, I Miss You)",
      artist: "Alex Crichton",
      src: "assets/audio/12-what-if-i-call.mp3",
      lyrics: ""
    },
    {
      title: "To the Bone",
      artist: "Pamungkas",
      src: "assets/audio/13-to-the-bone.mp3",
      lyrics: ""
    },
    {
      title: "Multo",
      artist: "Cup of Joe",
      src: "assets/audio/14-multo.mp3",
      lyrics: ""
    }
    ]
  },


  // 5 Foto berbingkai hati (berdiri di meja kue 3D, bisa diketuk untuk dilihat lebih besar)
  // Foto ada di folder `picture/`. `focus` mengatur bagian foto yang tampil di dalam
  // bingkai hati (posisi horizontal lalu vertikal, seperti CSS object-position).
  // `caption` boleh diisi untuk keterangan di bawah foto; kalau kosong, keterangan tidak tampil.
  photos: [
    {
      id: 1,
      src: "picture/pic1.jpeg",
      focus: "54% 6%",
      placeholderLabel: "Foto 1",
      caption: "",
      alt: "Foto kenangan Nabilla 1"
    },
    {
      id: 2,
      src: "picture/pic2.jpeg",
      focus: "50% 36%",
      placeholderLabel: "Foto 2",
      caption: "",
      alt: "Foto kenangan Nabilla 2"
    },
    {
      id: 3,
      src: "picture/pic3.jpeg",
      focus: "69% 50%",
      placeholderLabel: "Foto 3",
      caption: "",
      alt: "Foto kenangan Nabilla 3"
    },
    {
      id: 4,
      src: "picture/pic4.jpeg",
      focus: "82% 50%",
      placeholderLabel: "Foto 4",
      caption: "",
      alt: "Foto kenangan Nabilla 4"
    },
    {
      id: 5,
      src: "picture/pic5.jpeg",
      focus: "83% 50%",
      placeholderLabel: "Foto 5",
      caption: "",
      alt: "Foto kenangan Nabilla 5"
    }
  ]
};
