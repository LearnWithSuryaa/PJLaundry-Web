<?php

$operatingHoursNotice = 'Pemesanan melalui WhatsApp dapat dilakukan selama 24 jam. Konfirmasi dilakukan pada jam operasional.';
$operatingHours = [
    ['days' => 'Senin-Jumat', 'hours' => '08.00-20.00'],
    ['days' => 'Sabtu', 'hours' => '08.00-18.00'],
    ['days' => 'Minggu dan hari libur nasional', 'hours' => '09.00-15.00'],
];

return [
    'timezone' => 'Asia/Jakarta',
    'name' => 'PJ Laundry',
    'tagline' => 'Serahkan cucian, lanjutkan harimu.',
    'logo_url' => '/pj-laundry-logo.webp',
    'whatsapp_url' => 'https://wa.me/6281232052919?text='.rawurlencode('Halo PJ Laundry, saya ingin memesan layanan laundry.'),
    'branches' => [
        'Bojonegoro Kota',
        'Balen',
        'Kapas',
    ],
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
            'is_active' => false,
            'capacity_kg' => 80,
            'opening_time' => '09.00',
            'closing_time' => '17.00',
            'services_available' => ['Kiloan', 'Satuan'],
        ],
    ],
    'address' => 'Jl. Kelapa No. 141, Kabunan, Balen, Bojonegoro',
    'maps_url' => 'https://www.google.com/maps/search/?api=1&query='.rawurlencode('Putra Jaya Laundry Jl. Kelapa No. 141, Kabunan, Balen, Bojonegoro'),
    'hours' => $operatingHours,
    'hours_notice' => $operatingHoursNotice,
    'care_flags' => [
        [
            'tone' => 'green',
            'label' => 'Aman & Standar',
            'title' => 'Pakaian kasual & tekstil harian',
            'items' => ['Katun & denim', 'Kaos & kemeja', 'Sprei & bedding', 'Handuk & pakaian rumah', 'Tekstil sintetis biasa'],
            'handling' => ['Dicuci menggunakan mesin secara higienis.', 'Menggunakan deterjen ramah serat.', 'Pengeringan dengan kontrol suhu.', 'Finishing menggunakan setrika uap.'],
            'notice' => 'Bahan umum ini diproses dengan prosedur standar selama tidak ada risiko tinggi luntur atau menyusut.',
        ],
        [
            'tone' => 'yellow',
            'label' => 'Perhatian Khusus',
            'title' => 'Bahan sensitif & ornamen khusus',
            'items' => ['Sutra, brokat & sifon', 'Rajut halus & wol', 'Sablon karet / DTF tebal', 'Payet & manik-manik', 'Label Dry Clean Only', 'Pakaian berisiko luntur'],
            'handling' => ['Wajib konfirmasi saat barang diserahkan.', 'Dapat dicuci terpisah.', 'Menggunakan kantong jaring pelindung.', 'Tersedia opsi gentle wash satuan.'],
            'notice' => 'Tanpa konfirmasi khusus sebelum proses dimulai, PJ Laundry tidak bertanggung jawab atas kerusakan pada barang berisiko ini.',
        ],
        [
            'tone' => 'red',
            'label' => 'Di Luar Layanan',
            'title' => 'Kondisi non-higienis & berisiko',
            'items' => ['Noda kimia, oli & cat', 'Jamur berat atau kondisi membusuk', 'Noda biologis mengering', 'Kerusakan atau sobek ekstrem', 'Sepatu dengan sol hancur atau lepas'],
            'handling' => ['Dapat ditolak atau dikembalikan saat inspeksi serah terima.', 'Tidak dikenakan biaya tambahan.', 'Kebijakan ini menjaga higienitas serta melindungi mesin dan cucian pelanggan lain.'],
        ],
    ],
    'customer_guidelines' => [
        [
            'title' => 'Periksa Isi Saku',
            'description' => 'Keluarkan uang, koin, kartu penting, perhiasan, dan tisu sebelum pakaian ditimbang.',
        ],
        [
            'title' => 'Informasikan Noda Spesifik',
            'description' => 'Beritahu tim jika ada noda tinta, getah, atau minyak agar dapat diberikan pre-spotting.',
        ],
        [
            'title' => 'Garansi Klaim 1×24 Jam',
            'description' => 'Periksa cucian saat diterima. Komplain atau perbaikan diproses dalam 1×24 jam dengan menunjukkan nota resmi.',
        ],
    ],
    'process' => [
        ['title' => 'Serah Terima & Cek Barang', 'description' => 'Pakaian diterima, ditimbang atau dihitung, diperiksa bersama pelanggan, kemudian dicatat sebagai bukti transaksi.'],
        ['title' => 'Sortir & Pra-Perawatan', 'description' => 'Pakaian dipisahkan berdasarkan warna dan bahan. Noda membandel mendapatkan penanganan awal sebelum proses pencucian.'],
        ['title' => 'Proses Pencucian', 'description' => 'Pakaian dicuci menggunakan program mesin yang sesuai, deterjen ramah lingkungan, dan air bersih. Proses pencucian dipantau secara berkala.'],
        ['title' => 'Pengeringan & Finishing', 'description' => 'Pakaian dikeringkan hingga tuntas, kemudian dilipat atau digantung dan dikemas sesuai jenis layanan.'],
        ['title' => 'Notifikasi & Pengambilan', 'description' => 'Pelanggan menerima notifikasi melalui WhatsApp ketika cucian selesai. Cucian kemudian diambil pelanggan atau dikirim sesuai kesepakatan.'],
    ],
    'faq' => [
        [
            'question' => 'Berapa lama waktu pengerjaan laundry?',
            'answer' => 'Waktu pengerjaan dihitung sejak barang diterima dan dicatat.',
            'details' => [
                'Cuci Reguler: 1-2 hari kerja.',
                'Cuci Express: 3-5 jam, dengan minimum pemesanan 3 kg.',
                'Karpet & Sepatu: 2-3 hari kerja.',
            ],
        ],
        [
            'question' => 'Apakah ada garansi jika pakaian rusak atau hilang?',
            'answer' => 'PJ Laundry bertanggung jawab atas kerusakan yang disebabkan oleh kelalaian dalam proses pengerjaan. Kompensasi maksimal sebesar 5 kali tarif pencucian barang terkait. Kerusakan pada barang dengan risiko khusus yang telah diinformasikan dan disetujui pelanggan termasuk pengecualian sesuai ketentuan.',
        ],
        [
            'question' => 'Apakah tersedia layanan antar-jemput laundry?',
            'answer' => 'Layanan antar-jemput dapat dipesan melalui WhatsApp. Gratis antar-jemput untuk radius 0–3 km dengan minimum pesanan 5 kg, hanya jika penjemputan dan pengantaran dapat masuk rute gabungan terjadwal.',
            'details' => [
                'Radius lebih dari 3 km hingga 5 km dikenakan Rp5.000 per perjalanan.',
                'Penjemputan dan pengantaran dihitung sebagai dua perjalanan, sehingga estimasi pulang-pergi zona 3–5 km adalah Rp10.000.',
                'Alamat, radius layanan, dan jadwal rute gabungan dikonfirmasi melalui WhatsApp.',
            ],
        ],
        [
            'question' => 'Apakah tersedia pilihan parfum laundry?',
            'answer' => 'Parfum standar tidak dikenakan biaya tambahan.',
            'details' => [
                'Lavender.',
                'Fresh Cotton.',
                'Unscented (tanpa parfum), untuk pelanggan dengan kulit sensitif.',
            ],
        ],
        [
            'question' => 'Kapan outlet PJ Laundry beroperasi?',
            'answer' => $operatingHoursNotice,
            'schedule' => $operatingHours,
        ],
        [
            'question' => 'Bagaimana cara mengetahui status cucian?',
            'answer' => 'Pelanggan menerima nomor nota unik melalui WhatsApp yang dapat digunakan untuk memeriksa status cucian. Notifikasi status diberikan secara otomatis melalui tahapan berikut:',
            'list_type' => 'ordered',
            'details' => [
                'Diterima.',
                'Dalam proses.',
                'Selesai.',
                'Siap diambil.',
            ],
        ],
    ],
];
