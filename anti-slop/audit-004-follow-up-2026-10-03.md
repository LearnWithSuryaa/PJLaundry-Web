# Tindak lanjut audit antislop: FAQ PJ Laundry

1. **Selesai: R-38:** FAQ kini memiliki enam topik sesuai brief, dengan rincian durasi, kompensasi, area dan biaya antar-jemput, pilihan parfum, jam operasional, dan tahapan status cucian. Judul dan deskripsi section juga telah ditambahkan tanpa tanda pemisah pada judul.
   - Verifikasi: browser menampilkan keenam pertanyaan dan seluruh rincian yang diminta.
2. **Selesai: R-27:** Daftar kosong menampilkan pesan status. Data FAQ yang bukan array menampilkan pesan error yang dapat diumumkan teknologi bantu.
   - Verifikasi: kondisi kosong dan error diuji lewat respons profil lokal yang dimodifikasi sementara; kedua pesan tampil. Route kemudian dikembalikan ke data normal.

Build `npm run build` berhasil. `php artisan test --compact` lulus dengan 5 tes dan 19 assertion. Pint lulus untuk `config/pj_laundry.php`.

Uji browser: item accordion dapat dibuka dan ditutup dengan klik serta tombol `Enter` dan `Space`. Jadwal outlet dan empat status cucian tampil sesuai brief. Tidak ada horizontal overflow pada lebar 320, 360, 390, 768, dan 1024 px; tidak ditemukan error console atau page error.

Alasan visual: layout dua kolom menjaga judul dan deskripsi terpisah dari jawaban, lalu berubah menjadi satu kolom pada mobile. Format daftar mempertahankan rincian operasional agar mudah dipindai, sedangkan jadwal memakai pasangan hari dan jam yang tetap terbaca pada layar sempit. Chevron memberi petunjuk buka atau tutup dan indikator fokus memakai warna biru gelap yang kontras dengan latar.

3. **Selesai: perilaku accordion tunggal:** Membuka pertanyaan lain menutup jawaban sebelumnya; mengeklik pertanyaan yang terbuka menutupnya.
   - Verifikasi: klik mengganti item terbuka dan menutup item aktif. `Enter` dan `Space` juga membuka, mengganti, dan menutup item dengan hanya satu jawaban terbuka.
4. **Selesai: transisi FAQ:** Panel jawaban membuka dan menutup melalui transisi grid dan opacity selama 300 ms; chevron ikut berputar. Transisi dinonaktifkan saat pengguna memilih pengurangan gerakan.
   - Verifikasi: browser merekam tinggi dan opacity panel berubah di tengah animasi buka dan tutup, lalu kembali ke tinggi 0px setelah ditutup. Mode reduced motion mengurangi durasi transisi menjadi 0,01 ms.

Alasan gerak: animasi tinggi mengikuti perubahan ruang jawaban sehingga daftar di sekitarnya bergeser secara alami, sementara opacity membantu isi masuk dan keluar tanpa membuat gerakan berlebihan.
