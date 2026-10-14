<?php

namespace App\Http\Controllers;

use Illuminate\Contracts\View\View;

class LaundryController extends Controller
{
    /**
     * Tampilkan halaman profil bisnis dan daftar outlet.
     */
    public function index(): View
    {
        $profile = config('pj_laundry');
        $businessName = (string) ($profile['name'] ?? 'PJ Laundry');
        $tagline = (string) ($profile['tagline'] ?? 'Serahkan cucian, lanjutkan harimu.');
        $outlets = (array) ($profile['outlets'] ?? []);

        // Server-Side Processing: olah data outlet menggunakan function dan operator
        $outletStats = $this->calculateOutletStats($outlets);
        $processedOutlets = $this->enrichOutletsWithStatus($outlets);

        return view('public.landing', [
            'profile' => $profile,
            'businessName' => $businessName,
            'tagline' => $tagline,
            'outlets' => $processedOutlets,
            'outletStats' => $outletStats,
        ]);
    }

    /**
     * Hitung statistik outlet menggunakan operator aritmetika dan perbandingan.
     *
     * @param  array<int, array<string, mixed>>  $outlets
     * @return array{total: int, active: int, inactive: int, total_capacity: int}
     */
    public function calculateOutletStats(array $outlets): array
    {
        $totalOutlets = count($outlets);
        $activeCount = 0;
        $inactiveCount = 0;
        $totalCapacity = 0;

        foreach ($outlets as $outlet) {
            $totalCapacity += (int) ($outlet['capacity_kg'] ?? 0);

            if (($outlet['is_active'] ?? false) === true) {
                $activeCount++;
            } else {
                $inactiveCount++;
            }
        }

        return [
            'total' => $totalOutlets,
            'active' => $activeCount,
            'inactive' => $inactiveCount,
            'total_capacity' => $totalCapacity,
        ];
    }

    /**
     * Lengkapi data outlet dengan format status hasil conditional PHP.
     *
     * @param  array<int, array<string, mixed>>  $outlets
     * @return array<int, array<string, mixed>>
     */
    public function enrichOutletsWithStatus(array $outlets): array
    {
        $result = [];

        foreach ($outlets as $outlet) {
            $statusInfo = $this->formatOutletStatus((bool) ($outlet['is_active'] ?? false));
            $outlet['status_label'] = $statusInfo['label'];
            $outlet['status_class'] = $statusInfo['class'];
            $outlet['is_operational'] = $statusInfo['is_operational'];
            $result[] = $outlet;
        }

        return $result;
    }

    /**
     * Mengolah status outlet menggunakan conditional logic PHP.
     *
     * @return array{label: string, class: string, is_operational: bool}
     */
    public function formatOutletStatus(bool $isActive): array
    {
        if ($isActive) {
            return [
                'label' => 'Buka / Beroperasi',
                'class' => 'status-badge-active',
                'is_operational' => true,
            ];
        } else {
            return [
                'label' => 'Tutup Sementara',
                'class' => 'status-badge-closed',
                'is_operational' => false,
            ];
        }
    }
}
