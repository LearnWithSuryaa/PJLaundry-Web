# Panduan Teknis Utama: Scroll-Driven Image Sequence untuk Hero Section

**Status:** Dokumen Resmi — Acuan Implementasi Frontend
**Studi Kasus Rujukan:** Pola Hero Section pada situs *Grand Theft Auto VI* (Rockstar Games)
**Cakupan:** UI/UX, arsitektur DOM, implementasi JavaScript, pipeline aset, performa, aksesibilitas, dan QA

---

## Daftar Isi

1. [Ringkasan Eksekutif](#1-ringkasan-eksekutif)
2. [Analisis Pola UI/UX](#2-analisis-pola-uiux)
3. [Arsitektur Teknis & Struktur DOM](#3-arsitektur-teknis--struktur-dom)
4. [Implementasi JavaScript (GSAP + Canvas)](#4-implementasi-javascript-gsap--canvas)
5. [Pipeline Aset Gambar](#5-pipeline-aset-gambar)
6. [Optimasi Performa](#6-optimasi-performa)
7. [Aksesibilitas & Fallback Wajib](#7-aksesibilitas--fallback-wajib)
8. [Strategi Responsif (Mobile vs Desktop)](#8-strategi-responsif-mobile-vs-desktop)
9. [Penanganan Error & Edge Case](#9-penanganan-error--edge-case)
10. [Struktur Pasca-Scroll & Konversi](#10-struktur-pasca-scroll--konversi)
11. [Checklist QA Sebelum Rilis](#11-checklist-qa-sebelum-rilis)
12. [Struktur Proyek yang Direkomendasikan](#12-struktur-proyek-yang-direkomendasikan)

---

## 1. Ringkasan Eksekutif

Pola ini menggantikan video latar (`<video>`) dengan **rangkaian gambar statis yang dikendalikan oleh posisi scroll**, dirender ke `<canvas>` lewat JavaScript. Hasilnya: ilusi gerak sinematik yang sepenuhnya dikendalikan pengguna, tanpa beban *buffering* atau *codec* video.

**Kapan pola ini layak dipakai:**
- Hero section yang menjadi *centerpiece* narasi (landing page produk besar, game, film).
- Tersedia kapasitas untuk produksi aset gambar berurutan (puluhan–ratusan frame).
- Target audiens mayoritas memiliki koneksi dan device yang memadai (lihat §8 untuk strategi fallback).

**Kapan sebaiknya dihindari:**
- Konten yang harus SEO-first dan *above the fold* berisi teks penting bagi crawler.
- Trafik mobile dominan dengan device kelas bawah — pertimbangkan fallback video terkompresi atau gambar statis (lihat §8).

---

## 2. Analisis Pola UI/UX

### 2.1 Karakteristik Visual & Narasi
- **Cinematic Immersion** — elemen teks dihilangkan di awal hero section agar fokus visual murni ke karakter/atmosfer utama.
- **Seamless Transition** — antar-frame harus terasa kontinu, bukan seperti slideshow.
- **Narrative-Driven Funnel** — setelah sequence berakhir, halaman mengalir ke blok sinopsis singkat, lalu ke blok konversi (pre-order/CTA).

### 2.2 Pola Interaksi
| Pola | Deskripsi |
|---|---|
| **User-Controlled Pace** | Scroll maju memutar sequence ke depan; scroll balik (rewind) memutar mundur. |
| **Scroll Lock (Pinning)** | Viewport terkunci vertikal selama sequence berjalan agar transisi tidak terlewat. |
| **Strategic CTA Placement** | CTA konversi (pre-order, edisi produk) baru muncul *setelah* engagement visual terbangun — bukan di paling atas. |

> **Catatan desain:** Scroll-lock yang terlalu lama (>3 layar penuh) cenderung memicu frustrasi pengguna karena terasa "scroll-jacking". Batasi durasi pin section ke kisaran 200–300vh kecuali narasi benar-benar membutuhkan lebih.

---

## 3. Arsitektur Teknis & Struktur DOM

`<canvas>` dipilih di atas `<video>` karena video tag mahal untuk di-scrub frame-per-frame secara presisi mengikuti posisi scroll; canvas memberi kontrol penuh atas frame mana yang tampil di waktu tertentu.

```html
<div class="sequence-trigger" style="height: 300vh;">
  <div class="sticky-viewport" style="position: sticky; top: 0; height: 100vh; overflow: hidden;">
    <canvas
      id="hero-sequence"
      role="img"
      aria-label="Animasi sinematik perkenalan dunia produk"
      style="width: 100%; height: 100%; display: block;"
    ></canvas>

    <noscript>
      <img src="/assets/hero-fallback.jpg" alt="Visual perkenalan produk" />
    </noscript>

    <div class="ui-overlay" aria-hidden="false">
      <img src="/assets/brand-logo.svg" alt="Nama Produk" class="brand-logo" />
      <p class="release-banner">Tanggal rilis / status</p>
    </div>
  </div>
</div>

<section class="story-synopsis reveal-on-scroll">
  <h2>Judul Narasi</h2>
  <p>Teks sinopsis singkat untuk membangun konteks dunia/produk.</p>
</section>

<section class="preorder-editions">
  <div class="edition-card">Edisi Standar</div>
  <div class="edition-card">Edisi Premium</div>
</section>

<section class="media-gallery">
  <h2>Trailer & Artwork</h2>
</section>
```

**Keputusan desain penting:**
- `role="img"` + `aria-label` pada canvas wajib ada — canvas secara native tidak punya semantik apa pun bagi screen reader.
- `<noscript>` fallback gambar statis menjaga halaman tetap bermakna tanpa JS.
- `aria-hidden` pada overlay logo/banner **harus `false`** kecuali elemen tersebut benar-benar dekoratif.

---

## 4. Implementasi JavaScript (GSAP + Canvas)

Library: **GSAP** + plugin **ScrollTrigger** untuk kalkulasi scrubbing dan easing. Library lain (Framer Motion, Lenis, atau native `IntersectionObserver` + custom RAF loop) juga bisa dipakai dengan prinsip yang sama — bagian ini memberi referensi implementasi GSAP karena paling matang untuk scroll-scrubbing presisi tinggi.

```javascript
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const canvas = document.getElementById("hero-sequence");
const context = canvas.getContext("2d");

const FRAME_COUNT = 148;
const getFrameUrl = (index) =>
  `/assets/sequence/frame_${index.toString().padStart(4, "0")}.webp`;

const images = [];
const playhead = { frame: 0 };
let imagesLoaded = 0;

function setCanvasSize() {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = canvas.clientWidth * dpr;
  canvas.height = canvas.clientHeight * dpr;
  context.scale(dpr, dpr);
}

function render() {
  const img = images[Math.floor(playhead.frame)];
  if (img && img.complete) {
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(img, 0, 0, canvas.clientWidth, canvas.clientHeight);
  }
}

function preloadSequence(onComplete) {
  for (let i = 0; i < FRAME_COUNT; i++) {
    const img = new Image();
    img.onload = () => {
      imagesLoaded++;
      if (i === 0) render(); // tampilkan frame pertama sesegera mungkin
      if (imagesLoaded === FRAME_COUNT && onComplete) onComplete();
    };
    img.onerror = () => {
      console.warn(`Gagal memuat frame ${i}`);
      imagesLoaded++; // tetap dihitung agar tidak menggantung selamanya
    };
    img.src = getFrameUrl(i);
    images.push(img);
  }
}

function initScrollAnimation() {
  gsap.to(playhead, {
    frame: FRAME_COUNT - 1,
    snap: "frame",
    ease: "none",
    scrollTrigger: {
      trigger: ".sequence-trigger",
      start: "top top",
      end: "bottom bottom",
      pin: ".sticky-viewport",
      scrub: 1, // hindari nilai >1.5; delay berlebihan terasa "berat" di scroll cepat
      onUpdate: render,
      invalidateOnRefresh: true, // re-kalkulasi saat resize/orientasi berubah
    },
  });
}

window.addEventListener("resize", () => {
  setCanvasSize();
  render();
});

setCanvasSize();
preloadSequence(initScrollAnimation);
```

**Perbedaan penting dari implementasi naif:**
- `setCanvasSize()` memperhitungkan `devicePixelRatio` agar gambar tidak blur di layar retina.
- `onerror` ditangani agar satu frame gagal tidak menggantung proses preload selamanya.
- `invalidateOnRefresh: true` mencegah pin position salah saat user resize window atau rotasi device.
- `scrub` dijaga ≤1 — nilai tinggi (1.5–2) terasa elegan di video demo tapi memicu *lag* terasa saat scroll cepat di device nyata.

---

## 5. Pipeline Aset Gambar

Sequence frame biasanya diekstrak dari video sumber resolusi tinggi. Pipeline yang direkomendasikan:

1. **Render/Export video master** (mis. 1920×1080, 24–30fps) dari tim motion/3D.
2. **Ekstraksi frame** menggunakan `ffmpeg`:
   ```bash
   ffmpeg -i master.mp4 -vf "fps=12" -q:v 2 frame_%04d.jpg
   ```
   Frame rate 10–15fps untuk sequence biasanya cukup halus tanpa membengkakkan jumlah file.
3. **Kompresi ke WebP/AVIF**:
   ```bash
   for f in frame_*.jpg; do cwebp -q 75 "$f" -o "${f%.jpg}.webp"; done
   ```
4. **Resize bertingkat** untuk dukungan responsif — sediakan minimal 2 set resolusi (mis. 1280px lebar untuk desktop, 720px untuk mobile) agar device kecil tidak mengunduh aset desktop secara penuh.
5. **Distribusi via CDN** dengan cache-control panjang (aset sequence praktis statis pasca-rilis).

---

## 6. Optimasi Performa

| Teknik | Tujuan |
|---|---|
| **Rendering via Canvas** | Memindahkan beban repaint ke GPU, menjaga frame rate stabil mendekati 60fps. |
| **Kompresi WebP/AVIF** | Memangkas ukuran file ~30–50% dibanding JPEG pada kualitas visual setara. |
| **Passive Event Listener** | ScrollTrigger GSAP otomatis menerapkan `{ passive: true }` pada listener scroll/touch, mencegah pemblokiran main thread. |
| **Lazy-batch preload** | Untuk sequence >150 frame, preload bertahap (mis. 30 frame pertama dulu, sisanya di background) agar *time-to-interactive* tidak tertunda. |
| **Defer di luar viewport** | Inisialisasi `preloadSequence()` hanya setelah hero section mendekati viewport (`IntersectionObserver`), bukan langsung saat page load, agar tidak bersaing dengan resource kritikal LCP. |
| **Audit dengan Lighthouse/WebPageTest** | Pastikan teknik ini tidak menaikkan **LCP** dan **TBT** di luar batas yang dapat diterima (LCP <2.5s, TBT <200ms sebagai target umum). |

---

## 7. Aksesibilitas & Fallback Wajib

Bagian ini sering terlewat dalam implementasi "demo" tapi **wajib** untuk panduan resmi produksi:

- **`prefers-reduced-motion`** — pengguna yang mengaktifkan preferensi ini di OS harus mendapat versi statis (gambar diam frame terakhir/representatif), bukan animasi scroll penuh:
  ```javascript
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion) {
    // render satu frame statis representatif, skip ScrollTrigger pin
    images[Math.floor(FRAME_COUNT / 2)].onload = render;
  } else {
    preloadSequence(initScrollAnimation);
  }
  ```
- **Teks alternatif** — canvas tidak punya teks bawaan; `role="img"` + `aria-label` deskriptif adalah minimum, bukan opsional.
- **Navigasi keyboard** — pastikan scroll-lock tidak memerangkap pengguna keyboard/screen reader; sediakan elemen "skip animation" yang bisa di-fokus dengan Tab.
- **Tanpa JavaScript** — `<noscript>` fallback gambar statis (lihat §3) menjaga konten tetap bermakna.

---

## 8. Strategi Responsif (Mobile vs Desktop)

Scroll-lock + scrubbing presisi tinggi yang nyaman di desktop **tidak otomatis nyaman di mobile**, karena momentum scroll dan ukuran sequence aset berbeda jauh.

- **Deteksi device & sesuaikan beban:** kurangi `FRAME_COUNT` efektif untuk mobile (mis. interpolasi setengah frame) atau turunkan resolusi aset.
- **Pertimbangkan fallback video native di mobile** — pada beberapa kasus, `<video>` ringan dengan autoplay/loop sederhana (tanpa scroll-scrub) memberi pengalaman lebih stabil di device kelas bawah daripada canvas sequence penuh.
- **Uji *touch momentum scrolling*** (khususnya Safari iOS) — perilaku `scrub` GSAP bisa terasa berbeda dibanding trackpad/mouse wheel desktop; selalu uji di device fisik, bukan hanya emulator browser.

---

## 9. Penanganan Error & Edge Case

- **Frame gagal dimuat** → render frame terakhir yang valid sebagai placeholder, jangan biarkan canvas kosong/putih.
- **Koneksi lambat** → tampilkan indikator loading minimal (progress bar berbasis `imagesLoaded / FRAME_COUNT`) sebelum sequence interaktif diaktifkan.
- **Resize/orientasi berubah di tengah animasi** → `invalidateOnRefresh: true` (lihat §4) + re-render frame aktif saat ini, bukan reset ke frame 0.
- **User scroll sangat cepat (fling)** → karena `snap: "frame"` membulatkan ke frame terdekat, pastikan ini tidak menyebabkan lompatan visual kasar; uji dengan scroll cepat ekstrem.

---

## 10. Struktur Pasca-Scroll & Konversi

Setelah sequence berakhir, fungsi halaman berubah dari **imersi visual** menjadi **pusat informasi & konversi**:

1. **Reveal Animation** — section berikutnya muncul dengan efek fade-up (ScrollTrigger terpisah dari section sequence utama, bukan reuse instance yang sama).
2. **Modular Components:**
   - **Story Block** — narasi singkat, padat, mendukung konteks dari hero.
   - **Cross-Sell Block** — varian/edisi produk, perbandingan harga/fitur.
   - **Media Block** — embed video (YouTube/Vimeo iFrame) + grid galeri screenshot.
3. **Cookie & Privacy Compliance** — untuk traffic global, pastikan consent management (mis. OneTrust atau setara) terpasang di footer/awal load, sesuai regulasi yang berlaku di region target (GDPR, dsb).

---

## 11. Checklist QA Sebelum Rilis

- [ ] Sequence diuji di Chrome, Safari, Firefox (desktop) dan Safari iOS, Chrome Android (mobile)
- [ ] `prefers-reduced-motion` menghasilkan fallback statis yang berfungsi
- [ ] `<noscript>` fallback tampil benar saat JS dimatikan
- [ ] Tidak ada console error saat frame gagal dimuat (simulasikan dengan throttling network)
- [ ] LCP & TBT tidak melebihi target performa tim (ukur dengan Lighthouse)
- [ ] Scroll-lock tidak memerangkap keyboard/screen reader user
- [ ] Aset sudah dikompresi WebP/AVIF dan di-serve lewat CDN dengan cache-control yang benar
- [ ] Resize/orientasi device tidak merusak posisi pin atau frame yang tampil
- [ ] CTA pasca-scroll terukur lewat analytics (event scroll-depth, klik CTA)

---

## 12. Struktur Proyek yang Direkomendasikan

```
/src
  /components
    HeroSequence.jsx
    StorySynopsis.jsx
    EditionCards.jsx
    MediaGallery.jsx
  /hooks
    useScrollSequence.js     # encapsulate preload + GSAP logic dari §4
    useReducedMotion.js
  /assets
    /sequence
      /desktop                # set resolusi tinggi
      /mobile                 # set resolusi rendah
    brand-logo.svg
    hero-fallback.jpg
/scripts
  extract-frames.sh           # pipeline ffmpeg dari §5
  compress-webp.sh
```

Memisahkan logika scroll-sequence ke custom hook (`useScrollSequence.js`) membuat pola ini reusable lintas proyek tanpa duplikasi kode tiap kali ada hero section baru dengan kebutuhan serupa.

---

### Catatan Akhir

Dokumen ini dirancang sebagai **acuan hidup** — perbarui bagian performa dan checklist QA setiap kali ada perubahan signifikan pada library (versi GSAP baru) atau target browser/device dukungan tim berubah.
