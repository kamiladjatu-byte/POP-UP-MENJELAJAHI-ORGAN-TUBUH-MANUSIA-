/* Mesin buku pop-up. Untuk proyek baru TIDAK perlu mengubah file ini (lihat config.js). */
(() => {
  "use strict";
  const K = window.KONFIGURASI;
  const $ = (id) => document.getElementById(id);
  if (!K || !Array.isArray(K.halaman) || !K.halaman.length) {
    document.body.textContent = "config.js tidak terbaca atau daftar halaman kosong. Periksa tanda koma dan kutip.";
    return;
  }

  /* ---------- Susun halaman: sampul depan + daftar di config ---------- */
  let nomor = 0;
  const HAL = [{ label: K.labelSampulDepan || "Sampul Depan", judul: "" }].concat(
    K.halaman.map((h) => ({
      ...h,
      label: h.sampulBelakang
        ? K.labelSampulBelakang || "Sampul Belakang"
        : `${K.labelHalaman || "Halaman"} ${++nomor}`
    }))
  );

  /* ---------- Identitas dan tema ---------- */
  const akar = document.documentElement.style;
  Object.entries(K.tema || {}).forEach(([n, v]) => akar.setProperty("--" + n, v));
  const [rw, rh] = String(K.rasio || "16/9").split(/[\/:]/).map(Number);
  if (rw && rh) { akar.setProperty("--rw", rw); akar.setProperty("--rh", rh); }
  let font = K.font || "system-ui, sans-serif";
  if (K.fileFont) {
    const s = document.createElement("style");
    s.textContent = `@font-face{font-family:"FontBuku";src:url("${K.fileFont}")}`;
    document.head.appendChild(s);
    font = `"FontBuku", ${font}`;
  }
  document.body.style.fontFamily = font;
  if (K.gambarLatar) $("app").style.backgroundImage = `url("${K.gambarLatar}")`;
  document.title = K.judul;
  $("judul").textContent = K.judul;
  [K.mataPelajaran,
   K.kelas && `Kelas ${K.kelas}${K.jenjang ? " " + K.jenjang : ""}`,
   !K.kelas && K.jenjang,
   K.fase && `Fase ${K.fase}`,
   K.semester && `Semester ${K.semester}`,
   K.topik
  ].filter(Boolean).forEach((t) => {
    const li = document.createElement("li");
    li.textContent = t;
    $("identitas").appendChild(li);
  });
  $("pembuat").textContent = K.pembuat ? `Disusun oleh ${K.pembuat}` : "";

  /* ---------- Pemutar dua lapis (mencegah layar hitam) ---------- */
  let [depan, belakang] = document.querySelectorAll("video.lapis");
  let posisi = 0;          // halaman tujuan / yang sedang tampil
  let tiket = 0;           // membatalkan pekerjaan lama
  let bergerak = false;    // true selama animasi diputar
  let bisu = false;
  let mulaiGerak = 0;

  const tunggu = (v, nama) => new Promise((ok, gagal) => {
    const beres = (f) => () => { v.removeEventListener(nama, a); v.removeEventListener("error", b); f(); };
    const a = beres(ok), b = beres(() => gagal(new Error("muat")));
    v.addEventListener(nama, a);
    v.addEventListener("error", b);
  });

  const frameSiap = (v) => new Promise((ok) => {
    if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(() => ok());
    else requestAnimationFrame(() => requestAnimationFrame(() => ok()));
    setTimeout(ok, 250);
  });

  function pasang(v, src) {
    if (v.getAttribute("src") !== src || v.error) { v.src = src; v.load(); }
  }

  function tukar() {
    belakang.classList.add("tampil");
    depan.classList.remove("tampil");
    depan.pause();
    [depan, belakang] = [belakang, depan];
  }

  function hentikanSemua() { depan.pause(); belakang.pause(); }

  function galat(src) {
    bergerak = false;
    $("pesan").textContent = `Video tidak dapat diputar: ${src}. Pastikan file ada di folder dan berformat MP4 (H.264).`;
    $("pesan").hidden = false;
    perbarui();
  }

  /* Tampilkan halaman sebagai gambar diam, tanpa memutar apa pun. */
  async function tampilkanDiam(i) {
    const t = ++tiket;
    hentikanSemua();
    bergerak = false;
    posisi = i;
    $("pesan").hidden = true;
    perbarui();
    const src = i === 0 ? HAL[1].video : HAL[i].video;
    const v = belakang;
    try {
      pasang(v, src);
      if (v.readyState < 1) await tunggu(v, "loadedmetadata");
      if (t !== tiket) return;
      const waktu = i === 0 ? 0 : Math.max(0, v.duration - 0.04);
      if (Math.abs(v.currentTime - waktu) > 0.01) {
        const p = tunggu(v, "seeked");
        v.currentTime = waktu;
        await p;
      }
      if (v.readyState < 2) await tunggu(v, "loadeddata");
      if (t !== tiket) return;
      tukar();
    } catch (e) { if (t === tiket) galat(src); }
  }

  /* Putar satu video transisi lalu berhenti di frame terakhir. */
  async function putar(src, tujuan) {
    const t = ++tiket;
    hentikanSemua();                       // tidak pernah dua video bersamaan
    const v = belakang;
    bergerak = true;
    mulaiGerak = performance.now();
    posisi = tujuan;
    $("pesan").hidden = true;
    perbarui();
    pasang(v, src);
    if (v.readyState >= 1) v.currentTime = 0;
    v.muted = bisu;
    v.loop = false;
    v.onended = () => { if (t === tiket) { bergerak = false; perbarui(); } };
    try {
      // play() dipanggil langsung dari klik agar diizinkan di iPhone/iPad
      await v.play().catch((e) => {
        if (e.name !== "NotAllowedError") throw e;
        aturSuara(true); v.muted = true;
        return v.play();
      });
      await frameSiap(v);
      if (t !== tiket) return;
      tukar();
    } catch (e) { if (t === tiket) galat(src); }
  }

  /* ---------- Navigasi ---------- */
  const terlaluCepat = () => bergerak && performance.now() - mulaiGerak < 400;  // klik ganda

  function maju() {
    if (terlaluCepat()) return;
    if (bergerak) return tampilkanDiam(posisi);          // klik lagi = lewati animasi
    if (posisi < HAL.length - 1) putar(HAL[posisi + 1].video, posisi + 1);
  }
  function mundur() {
    if (posisi === 0) return;
    const h = HAL[posisi];
    if (h.videoMundur && !bergerak) putar(h.videoMundur, posisi - 1);
    else tampilkanDiam(posisi - 1);                      // tanpa animasi buatan
  }
  function ulang() { if (posisi > 0) putar(HAL[posisi].video, posisi); }

  /* ---------- Indikator ---------- */
  const tombolHal = HAL.map((h, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = h.label;
    b.title = h.judul || h.label;
    b.addEventListener("click", () => tampilkanDiam(i));
    $("indikator").appendChild(b);
    return b;
  });

  function perbarui() {
    const h = HAL[posisi];
    $("status").textContent = h.judul ? `${h.label} · ${h.judul}` : h.label;
    tombolHal.forEach((b, i) => i === posisi ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"));
    const nav = $("indikator"), b = tombolHal[posisi];
    nav.scrollLeft += b.getBoundingClientRect().left - nav.getBoundingClientRect().left - (nav.clientWidth - b.clientWidth) / 2;
    $("btn-kiri").disabled = posisi === 0;
    $("btn-kanan").disabled = posisi === HAL.length - 1 && !bergerak;
    $("btn-ulang").disabled = posisi === 0;
  }

  /* ---------- Suara dan layar penuh ---------- */
  function aturSuara(nilai) {
    bisu = nilai;
    depan.muted = belakang.muted = bisu;
    $("btn-suara").classList.toggle("bisu", bisu);
    $("btn-suara").setAttribute("aria-label", bisu ? "Nyalakan suara" : "Matikan suara");
  }
  function layarPenuh() {
    const el = $("app");
    const aktif = document.fullscreenElement || document.webkitFullscreenElement;
    const semu = () => el.classList.toggle("penuh-semu");
    if (aktif) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    else if (el.requestFullscreen) el.requestFullscreen().catch(semu);
    else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
    else semu();
  }
  if (K.adaAudio === false) $("btn-suara").hidden = true;

  $("btn-kanan").addEventListener("click", maju);
  $("btn-kiri").addEventListener("click", mundur);
  $("btn-ulang").addEventListener("click", ulang);
  $("btn-suara").addEventListener("click", () => aturSuara(!bisu));
  $("btn-penuh").addEventListener("click", layarPenuh);

  document.addEventListener("keydown", (e) => {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (k === "arrowright") maju();
    else if (k === "arrowleft") mundur();
    else if (k === "r") ulang();
    else if (k === "m" && K.adaAudio !== false) aturSuara(!bisu);
    else if (k === "f") layarPenuh();
    else return;
    e.preventDefault();
  });

  let sentuhX = null;
  $("buku").addEventListener("pointerdown", (e) => { sentuhX = e.pointerType === "touch" ? e.clientX : null; });
  $("buku").addEventListener("pointerup", (e) => {
    if (sentuhX === null) return;
    const d = e.clientX - sentuhX;
    sentuhX = null;
    if (d < -50) maju(); else if (d > 50) mundur();
  });
  $("buku").addEventListener("contextmenu", (e) => e.preventDefault());

  window.addEventListener("resize", perbarui);   // penanda halaman tetap terlihat
  tampilkanDiam(0);
})();
