# Tindak lanjut audit antislop: section proses

1. **Selesai: R-05, C-4:** Layout proses memakai satu kolom pada layar sempit, dua kolom mulai 900px, dan lima kolom mulai 1200px. Kartu meregang sejajar dalam barisnya agar tinggi dan ritme konten tetap rapi.
   - Verifikasi: lebar 320, 390, 768, 900, 1199, dan 1200px tidak mengalami overflow; breakpoint menghasilkan 1, 1, 1, 2, 2, dan 5 kolom. Kartu sejajar pada desktop.
2. **Selesai: R-19:** Pada perangkat dengan pointer presisi, hover mengangkat kartu 4px dan memperbesar marker secara halus. Gerakan hover dinonaktifkan saat `prefers-reduced-motion` aktif.
   - Verifikasi: hover menghasilkan transformasi kartu `translateY(-4px)` dan marker `scale(1.06)`; mode reduced-motion menghasilkan `transform: none` pada keduanya.

Build `npm run build` berhasil. Pemeriksaan browser setelah reload tidak menemukan error console maupun page error; section proses tidak memiliki kontrol navigasi yang perlu diklik.

Alasan visual: lima tahap setara dipertahankan sebagai kartu berukuran seragam; dua kolom menjaga keterbacaan pada tablet, sedangkan garis penghubung muncul saat lima kolom cukup lega. Ikon mewakili tindakan nyata tiap tahap: pemeriksaan, penyortiran, pencucian, perapian pakaian, dan notifikasi. Panel kertas membedakan tahap di desktop; efek hover mengarahkan perhatian tanpa mengubah urutan dan dinonaktifkan untuk pengguna yang mengurangi gerakan.
