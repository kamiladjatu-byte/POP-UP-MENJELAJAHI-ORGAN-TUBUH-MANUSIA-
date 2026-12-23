/* =====================================================================
   KONFIGURASI BUKU  —  cukup ubah FILE INI untuk proyek baru.
   Simpan, lalu muat ulang (refresh) browser.
   ===================================================================== */
window.KONFIGURASI = {

  /* ---------- 1. Identitas ---------- */
  judul:         "Menjelajahi Organ Tubuh Manusia",
  mataPelajaran: "IPAS",
  topik:         "Mengenal Organ Tubuh Manusia",
  kelas:         "5",
  fase:          "C",
  semester:      "2",
  jenjang:       "SD",
  pembuat:       "",            // isi nama pembuat; kosong = tidak ditampilkan

  /* ---------- 2. Tampilan ---------- */
  rasio: "16/9",                // contoh: "16/9", "4/3", "1/1", "9/16"
  tema: {
    utama:  "#6b3fc4",          // warna tombol
    gelap:  "#43238a",          // bayangan tombol
    aksen:  "#ffd23f",          // penanda halaman aktif
    teks:   "#2c1a5c",
    latar:  "#f3d9ae"           // warna latar jika gambar tidak ada
  },
  font: '"Nunito", "Segoe UI Rounded", "Trebuchet MS", system-ui, sans-serif',
  fileFont: "",                 // opsional, font offline: "assets/fontku.woff2"
  gambarLatar: "assets/latar.jpg",   // "" = hanya warna latar
  adaAudio: true,               // false = tombol suara disembunyikan

  /* ---------- 3. Halaman dan video ----------
     Sampul depan = frame pertama video pada baris pertama.
     halaman   : urutan halaman. Setiap baris = 1 halaman tujuan.
                   video        = video perpindahan MENUJU halaman itu
                   judul        = nama halaman
                   videoMundur  = (opsional) video untuk kembali DARI halaman itu
                   sampulBelakang: true untuk halaman penutup
     Jumlah halaman dan jumlah video dihitung otomatis dari daftar ini.
  */
  labelSampulDepan:    "Sampul Depan",
  labelSampulBelakang: "Sampul Belakang",
  labelHalaman:        "Halaman",

  halaman: [
    { video: "media/01_sampul-depan-membuka.mp4",   judul: "Organ Tubuh Kita" },
    { video: "media/02_menuju-pencernaan.mp4",      judul: "Sistem Pencernaan" },
    { video: "media/03_menuju-pernapasan.mp4",      judul: "Sistem Pernapasan" },
    { video: "media/04_menuju-peredaran-darah.mp4", judul: "Sistem Peredaran Darah" },
    { video: "media/05_menuju-sistem-gerak.mp4",    judul: "Sistem Gerak" },
    { video: "media/06_menuju-hidup-sehat.mp4",     judul: "Hidup Sehat" },
    { video: "media/07_menutup-buku.mp4",           judul: "Sampai Jumpa", sampulBelakang: true }
  ]
};
