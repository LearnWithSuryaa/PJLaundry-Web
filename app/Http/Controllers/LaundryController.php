<?php

namespace App\Http\Controllers;

use App\Models\Service;
use Illuminate\Contracts\View\View;
use Illuminate\Http\Response;
use Illuminate\Support\Str;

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

        $services = Service::query()
            ->where('is_active', true)
            ->orderByRaw("CASE WHEN category = 'Layanan Kiloan' THEN 0 ELSE 1 END")
            ->orderBy('category')
            ->orderBy('name')
            ->get();

        $serviceGroups = $services
            ->reject(fn (Service $service): bool => $service->service_key === 'pickup')
            ->groupBy('category')
            ->map(fn ($categoryServices, string $category): array => [
                'category' => $category,
                'services' => $categoryServices->map(fn (Service $service): array => $this->mapServiceForCatalog($service))->values()->all(),
            ])
            ->values()
            ->all();

        $pickupService = $services
            ->firstWhere('service_key', 'pickup');

        $profile['services'] = $serviceGroups;
        $profile['pickup_service'] = $pickupService
            ? $this->mapServiceForCatalog($pickupService)
            : null;

        return view('public.landing', [
            'profile' => $profile,
            'businessName' => $businessName,
            'tagline' => $tagline,
            'outlets' => $processedOutlets,
            'outletStats' => $outletStats,
            'canonicalUrl' => $this->publicBaseUrl().'/',
        ]);
    }

    public function sitemap(): Response
    {
        $urls = [$this->publicBaseUrl().'/'];

        foreach (Service::query()->where('is_active', true)->whereNotNull('service_key')->pluck('service_key') as $key) {
            $urls[] = $this->publicBaseUrl().route('public.services.show', ['service' => $key], false);
        }

        $entries = implode('', array_map(fn (string $url): string => '<url><loc>'.e($url).'</loc></url>', $urls));
        $xml = '<?xml version="1.0" encoding="UTF-8"?>'
            .'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'.$entries.'</urlset>';

        return response($xml, 200, ['Content-Type' => 'application/xml; charset=UTF-8']);
    }

    public function servicePage(Service $service): View
    {
        abort_unless($service->is_active, 404);

        return view('public.service', [
            'service' => $service,
            'description' => Str::limit(strip_tags((string) $service->description), 155, ''),
            'canonicalUrl' => $this->publicBaseUrl().route('public.services.show', $service->service_key, false),
            'profile' => config('pj_laundry'),
        ]);
    }

    public function robots(): Response
    {
        $sitemapUrl = $this->publicBaseUrl().'/sitemap.xml';
        $content = "User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /api/\nDisallow: /login\nDisallow: /pesan\n\nSitemap: {$sitemapUrl}\n";

        return response($content, 200, ['Content-Type' => 'text/plain; charset=UTF-8']);
    }

    private function publicBaseUrl(): string
    {
        return rtrim((string) config('app.url'), '/');
    }

    /**
     * @return array{id: ?string, url: ?string, name: string, price: int, unit: string, quantity_type: string, estimate: string, details: string, features: array<int, string>, calculatable: bool}
     */
    private function mapServiceForCatalog(Service $service): array
    {
        return [
            'id' => $service->service_key,
            'url' => $service->service_key ? route('public.services.show', $service->service_key, false) : null,
            'name' => $service->name,
            'price' => $service->price,
            'unit' => $service->unit,
            'quantity_type' => $service->quantity_type,
            'estimate' => $service->estimate,
            'details' => $service->description,
            'features' => $service->features ?? [],
            'calculatable' => $service->calculatable,
        ];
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

    /**
     * Tampilkan halaman login (SPA React).
     */
    public function loginPage(): View
    {
        return view('public.login');
    }

    /**
     * Tampilkan halaman pemesanan (SPA React, butuh login).
     */
    public function orderPage(): View
    {
        $profile = config('pj_laundry');
        $outlets = (array) ($profile['outlets'] ?? []);
        $processedOutlets = $this->enrichOutletsWithStatus($outlets);

        $services = Service::query()
            ->where('is_active', true)
            ->orderByRaw("CASE WHEN category = 'Layanan Kiloan' THEN 0 ELSE 1 END")
            ->orderBy('category')
            ->orderBy('name')
            ->get();

        $serviceGroups = $services
            ->reject(fn (Service $service): bool => $service->service_key === 'pickup')
            ->groupBy('category')
            ->map(fn ($categoryServices, string $category): array => [
                'category' => $category,
                'services' => $categoryServices->map(fn (Service $service): array => $this->mapServiceForCatalog($service))->values()->all(),
            ])
            ->values()
            ->all();

        $pickupService = $services->firstWhere('service_key', 'pickup');

        $profile['services'] = $serviceGroups;
        $profile['pickup_service'] = $pickupService
            ? $this->mapServiceForCatalog($pickupService)
            : null;
        $profile['outlets'] = $processedOutlets;

        return view('public.order', ['profile' => $profile]);
    }
}
