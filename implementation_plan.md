# Rencana Implementasi: Pemenuhan Requirements Modul Week 5 (PHP Server-Side & Manajemen Outlet)

Dokumen ini merinci rencana implementasi untuk melengkapi seluruh kebutuhan modul Week 5 (halaman 11–16) pada proyek **PJ Laundry** menggunakan pendekatan **Opsi 1: Hybrid (Server-Side PHP/Blade + Interactive React)**.

---

## 1. Tujuan & Ruang Lingkup

Mengintegrasikan konsep inti **Server-Side Scripting PHP** ke dalam proyek yang sudah ada tanpa merusak fitur interaktif React yang sudah berjalan:
1. **PHP Fundamentals**: Penerapan variabel, tipe data, operator hitung/logika, conditional branching (`if-else`), looping (`foreach`), dan modular function.
2. **Server-Side HTML Output**: Menghasilkan markup HTML nyata langsung dari PHP sebelum dikirim ke browser (dapat dibuktikan melalui *View Page Source*).
3. **Manajemen Outlet & Company Profile**: Menampilkan profil usaha, statistik kapasitas & cabang aktif, serta kartu informasi detail outlet.
4. **Pengujian & Version Control**: Pembuatan feature test PHPUnit, formatting kode dengan Pint, inisialisasi Git, dan persiapan demo.

---

## 2. Rincian Perubahan Teknis per File

### 2.1. Penambahan Data Terstruktur Outlet di `config/pj_laundry.php`
Mengubah array sederhana `branches` menjadi struktur data outlet yang kaya agar mendukung pengujian tipe data, conditional, dan loop.

- **Lokasi file**: [config/pj_laundry.php](file:///Users/surya/Herd/WEB-A1/config/pj_laundry.php)
- **Data yang ditambahkan**:
  ```php
  'outlets' => [
      [
          'id' => 1,
          'name' => 'PJ Laundry Cabang Balen (Pusat)',
          'address' => 'Jl. Kelapa No. 141, Kabunan, Balen, Bojonegoro',
          'phone' => '0812-3205-2919',
          'is_active' => true,
          'capacity_kg' => 150,
          'opening_time' => '08.00',
          'closing_time' => '20.00',
          'services_available' => ['Kiloan', 'Satuan', 'Karpet', 'Sepatu'],
      ],
      [
          'id' => 2,
          'name' => 'PJ Laundry Cabang Bojonegoro Kota',
          'address' => 'Jl. Panglima Polim No. 45, Sumbang, Bojonegoro Kota',
          'phone' => '0812-3205-2920',
          'is_active' => true,
          'capacity_kg' => 120,
          'opening_time' => '08.00',
          'closing_time' => '20.00',
          'services_available' => ['Kiloan', 'Satuan', 'Sepatu'],
      ],
      [
          'id' => 3,
          'name' => 'PJ Laundry Cabang Kapas',
          'address' => 'Jl. Raya Kapas No. 12, Kapas, Bojonegoro',
          'phone' => '0812-3205-2921',
          'is_active' => false, // status tutup sementara untuk mendemonstrasikan conditional PHP
          'capacity_kg' => 80,
          'opening_time' => '09.00',
          'closing_time' => '17.00',
          'services_available' => ['Kiloan', 'Satuan'],
      ],
  ],
  ```

---

### 2.2. Pembuatan Controller & PHP Helper Functions
Membuat controller atau helper PHP terpisah untuk memproses logika bisnis sebelum data dikirim ke view Blade.

- **Lokasi file**: [app/Http/Controllers/LaundryController.php](file:///Users/surya/Herd/WEB-A1/app/Http/Controllers/LaundryController.php)
- **Konsep PHP yang diterapkan**:
  1. **Variabel & Tipe Data**:
     - String: `$businessName`, `$tagline`
     - Array: `$outlets`, `$outletStats`
     - Integer: `$totalOutlets`, `$activeCount`, `$inactiveCount`, `$totalCapacity`
     - Boolean: `$outlet['is_active']`
  2. **Operator**:
     - Operator Aritmetika & Increment (`+=`, `++`): Menghitung akumulasi kapasitas dan jumlah outlet aktif.
     - Operator Perbandingan (`===`, `!==`): Mengecek kesesuaian status.
  3. **Function Sederhana**:
     - `calculateOutletStats(array $outlets): array`: Menghitung total outlet, total aktif, total tutup, dan total kapasitas per hari.
     - `getOutletStatusBadge(bool $isActive): array`: Mengembalikan label (`Buka / Aktif` vs `Tutup Sementara`) dan kelas warna UI (`status-open` vs `status-closed`).

---

### 2.3. Pembaruan Route di `routes/web.php`
Mengalihkan route `/` dari sekadar `Route::view` ke controller agar pemrosesan server-side berjalan jelas dan rapi.

- **Lokasi file**: [routes/web.php](file:///Users/surya/Herd/WEB-A1/routes/web.php)
- **Kode**:
  ```php
  use App\Http\Controllers\LaundryController;

  Route::get('/', [LaundryController::class, 'index'])->name('home');
  ```

---

### 2.4. Template Blade Server-Side di `resources/views/public/`
Menambahkan markup server-side yang menyajikan profil usaha dan daftar outlet secara langsung dari PHP.

- **File baru**: [resources/views/public/partials/outlet_section.blade.php](file:///Users/surya/Herd/WEB-A1/resources/views/public/partials/outlet_section.blade.php)
- **File dimodifikasi**: [resources/views/public/landing.blade.php](file:///Users/surya/Herd/WEB-A1/resources/views/public/landing.blade.php)
- **Konsep PHP/Blade yang diterapkan**:
  - `@foreach ($outlets as $outlet)`: Menghasilkan kartu outlet dinamis dari loop PHP.
  - `@if ($outlet['is_active']) ... @else ... @endif`: Conditional menampilkan status dan catatan jam operasional.
  - Ringkasan statistik PHP di bagian atas section:
    - Total Outlet: `{{ $outletStats['total'] }}`
    - Outlet Beroperasi: `{{ $outletStats['active'] }}`
    - Outlet Tutup: `{{ $outletStats['inactive'] }}`
    - Kapasitas Total Harian: `{{ number_format($outletStats['total_capacity'], 0, ',', '.') }} kg/hari`
  - Desain mengikuti panduan `DESIGN.md` (warna hangat summer-inspired `#fff9d4`, `#ffebcc`, aksen biru `#8ec2ed`, font Fraunces & DM Sans, gaya panel kertas).

---

### 2.5. Styling CSS Bersih untuk Bagian PHP
Memastikan section outlet memiliki tampilan selaras dengan estetika PJ Laundry tanpa merusak styling yang ada.

- Menempatkan styling di CSS terintegrasi (atau inline Blade section terstruktur) yang responsif untuk layar mobile (320px–480px) hingga desktop.

---

### 2.6. Penambahan PHPUnit Feature Tests
Membuat dan memperbarui unit/feature test untuk memvalidasi bahwa seluruh komponen server-side PHP teruji otomatis.

- **Lokasi file**: [tests/Feature/OutletManagementTest.php](file:///Users/surya/Herd/WEB-A1/tests/Feature/OutletManagementTest.php)
- **Kasus Uji**:
  1. Halaman `/` menghasilkan status HTTP 200.
  2. HTML response mengandung teks nama outlet dari PHP (`Cabang Balen`, `Cabang Bojonegoro Kota`, `Cabang Kapas`).
  3. Conditional PHP berhasil merender label status (`Buka / Beroperasi` dan `Tutup / Pemeliharaan`).
  4. Perhitungan statistik via operator PHP tampil akurat di HTML (Total 3 outlet, 2 aktif, 1 tutup).

---

### 2.7. Inisialisasi Git & Persiapan GitHub
- Menjalankan `git init`.
- Memeriksa `.gitignore` agar file kredensial (`.env`), cache, dan direktori `vendor/` serta `node_modules/` tidak ikut terunggah.
- Membuat commit awal yang rapi: `feat: implementasi server-side outlet management dan profil usaha sesuai modul week 5`.
- Memberikan instruksi singkat untuk menghubungkan ke remote repository GitHub milik pengguna.

---

## 3. Checklist Kebutuhan Modul Week 5 vs Rencana Solusi

| Kebutuhan Modul | Solusi dalam Rencana Ini |
| :--- | :--- |
| **A.1 Company Profile** | Info profil bisnis, tagline, alamat pusat, dan layanan dirender langsung oleh PHP di HTML. |
| **A.2 Manajemen Outlet** | Data outlet dalam array PHP, ditampilkan via `@foreach`, status ditentukan via `@if`, dan diolah dengan function PHP. |
| **A.3 Server-Side Processing** | Request browser diterima controller -> data dihitung dengan function & operator -> HTML disusun utuh oleh Blade -> dikirim ke browser. |
| **B. Variabel & Datatype** | Variabel string, integer, boolean, dan multi-dimensional array digunakan secara eksplisit. |
| **B. Operator** | Operator `+=`, `++`, `===`, `&&` digunakan dalam fungsi agregasi data outlet. |
| **B. Conditional & Loop** | `@if` mengecek status aktif, `@foreach` mencetak daftar kartu outlet. |
| **B. Function PHP** | Fungsi terpisah untuk kalkulasi statistik dan pemformat status. |
| **B. Output HTML** | HTML dihasilkan langsung di server; terlihat di *View Page Source* browser tanpa membutuhkan JavaScript. |
| **C. Pengujian & Git** | PHPUnit tests dibuat dan dipastikan lulus; formatting Pint; git init & commit. |

---

## 4. Panduan Menjawab Pertanyaan Demo Modul

Setelah implementasi ini selesai, Anda akan siap 100% menjawab pertanyaan kunci saat demo:
1. **Data apa yang diproses?**
   *Jawaban*: Data profil usaha PJ Laundry dan data koleksi outlet/cabang (nama cabang, alamat, status keaktifan, kapasitas harian kg, dan jam buka).
2. **Variabel apa yang digunakan?**
   *Jawaban*: Variabel array `$outlets`, variabel string `$businessName`, variabel integer `$activeCount`, `$totalCapacity`, dan boolean `$is_active`.
3. **Bagaimana conditional dan loop bekerja di PHP?**
   *Jawaban*: Loop `foreach` mengiterasi setiap item outlet dari array. Di dalam loop, conditional `if ($outlet['is_active'])` memeriksa status outlet; jika true akan menampilkan badge hijau 'Buka / Beroperasi', jika false menampilkan badge oranye/merah 'Tutup Sementara'.
4. **Apa output PHP?**
   *Jawaban*: Output PHP adalah string dokumen HTML lengkap beserta struktur kartu outlet yang langsung dikirim ke browser sebelum JavaScript dieksekusi.
5. **Apa perbedaannya dengan JavaScript?**
   *Jawaban*: PHP dieksekusi di server sebelum halaman sampai ke pengguna (Server-Side Rendering). Jika dinonaktifkan JavaScript-nya, konten outlet dari PHP tetap tampil di browser dan terbaca mesin pencari (SEO-friendly). Sebaliknya, JavaScript (seperti kalkulator harga kami) dieksekusi di peramban pengguna (Client-Side) untuk interaktivitas dinamis tanpa reload halaman.
6. **Bagian mana yang paling tepat diproses dengan PHP?**
   *Jawaban*: Data bisnis utama, profil perusahaan, daftar outlet, dan data yang membutuhkan pengolahan data terpusat/keamanan di sisi server sebelum disajikan ke publik.

---

## 5. Rencana Tahapan Eksekusi

1. **Tahap 1**: Menambahkan array terstruktur `outlets` pada `config/pj_laundry.php`.
2. **Tahap 2**: Membuat `LaundryController.php` beserta fungsi pengolah statistik dan status.
3. **Tahap 3**: Mengarahkan route di `routes/web.php` ke controller.
4. **Tahap 4**: Membuat partial Blade `outlet_section.blade.php` dan mengintegrasikannya ke `landing.blade.php`.
5. **Tahap 5**: Menjalankan pengujian (PHPUnit & Browser check) dan perapian kode dengan Laravel Pint.
6. **Tahap 6**: Inisialisasi Git dan pembuatan commit pertama.
