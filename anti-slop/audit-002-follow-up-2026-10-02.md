# Tindak lanjut audit antislop: kalkulator multi-input

1. **Selesai — R-26, C-4:** Memilih atau menghapus layanan langsung dari kalkulator tidak lagi memanggil `scrollIntoView()`. Pilihan dari katalog tetap membawa pelanggan ke kalkulator.
   - Verifikasi: saat kalkulator sudah terlihat, memilih layanan mempertahankan posisi scroll.
2. **Selesai — R-03, C-4:** Baris jumlah kini memakai kolom layanan, jumlah, dan hapus yang sejajar pada layar lebar; stepper menyusut sesuai lebar layar kecil dan tombol hapus tetap terpisah jelas.
   - Verifikasi: lebar 320px tidak memiliki overflow pada baris atau halaman; stepper menambah jumlah dan hapus mengembalikan tampilan ke keadaan kosong.
