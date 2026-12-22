<?php

namespace Database\Seeders;

use App\Models\Service;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // User::factory(10)->create();

        User::query()->updateOrCreate([
            'email' => 'test@example.com',
        ], [
            'name' => 'Test User',
            'password' => Hash::make('password'),
        ]);

        $services = [
            ['regular', 'Cuci Reguler', 'Layanan Kiloan', 'Pilihan kiloan untuk kebutuhan laundry sehari-hari.', 6000, 'kg', 'weight', '1-2 hari', [], true],
            ['express', 'Cuci Express', 'Layanan Kiloan', 'Layanan kiloan untuk cucian yang perlu selesai lebih cepat.', 12000, 'kg', 'weight', '3-5 jam', ['Minimum pemesanan 3 kg.'], true],
            ['premium', 'Cuci Premium', 'Layanan Kiloan', 'Laundry sehari-hari dengan nilai tambah pada perawatan dan finishing.', 10000, 'kg', 'weight', '1-2 hari', ['Menggunakan deterjen premium.', 'Menggunakan pewangi eksklusif.', 'Pengemasan rapi.'], true],
            ['shirt', 'Kemeja / Kaos', 'Layanan Satuan', 'Kemeja dan kaos diproses sebagai layanan satuan.', 5000, 'pcs', 'piece', '1 hari', [], true],
            ['dress', 'Dress / Gaun', 'Layanan Satuan', 'Gaun mendapat penanganan untuk bahan halus.', 15000, 'pcs', 'piece', '1-2 hari', ['Penanganan bahan halus.'], true],
            ['blazer', 'Jas / Blazer', 'Layanan Satuan', 'Tersedia dry cleaning atau cuci manual.', 30000, 'pcs', 'piece', '2-3 hari', [], true],
            ['bedding', 'Sprei / Selimut', 'Layanan Satuan', 'Sprei dan selimut dihitung per potong.', 20000, 'pcs', 'piece', '1-2 hari', [], true],
            ['small-carpet', 'Karpet Kecil (s.d. 1m²)', 'Karpet & Sepatu', 'Karpet hingga 1 m² dikerjakan secara manual.', 20000, 'pcs', 'piece', '2-3 hari', [], true],
            ['large-carpet', 'Karpet Besar (>1m²)', 'Karpet & Sepatu', 'Karpet lebih dari 1 m² dihitung per meter persegi.', 15000, 'm²', 'area', '3-5 hari', [], true],
            ['regular-shoes', 'Sepatu Biasa', 'Karpet & Sepatu', 'Layanan untuk sepatu biasa.', 20000, 'pasang', 'pair', '1-2 hari', [], true],
            ['premium-shoes', 'Sepatu Kulit / Premium', 'Karpet & Sepatu', 'Penanganan khusus untuk sepatu kulit atau premium.', 40000, 'pasang', 'pair', '2-3 hari', [], true],
            ['pickup', 'Antar-Jemput', 'Antar-Jemput', 'Layanan antar-jemput sesuai radius dan jadwal.', 5000, 'perjalanan', 'piece', 'Sesuai radius & jadwal', [], false],
        ];

        $services = collect($services)->map(fn (array $service): array => [
            'service_key' => $service[0],
            'name' => $service[1],
            'category' => $service[2],
            'description' => $service[3],
            'features' => json_encode($service[8]),
            'price' => $service[4],
            'unit' => $service[5],
            'quantity_type' => $service[6],
            'estimate' => $service[7],
            'calculatable' => $service[9],
            'is_active' => true,
        ]);

        Service::query()->whereNull('service_key')->delete();

        Service::upsert($services->all(), ['service_key'], [
            'name', 'category', 'description', 'features', 'price', 'unit',
            'quantity_type', 'estimate', 'calculatable', 'is_active', 'updated_at',
        ]);
    }
}
