<section id="outlet" class="outlet-section" aria-labelledby="outlet-heading">
    <div class="outlet-container">
        <header class="outlet-header">
            <span class="outlet-eyebrow">JARINGAN CABANG &amp; STATUS</span>
            <h2 id="outlet-heading" class="outlet-title">Manajemen Outlet PJ Laundry</h2>
            <p class="outlet-subtitle">
                Data operasional dan kapasitas cabang laundry diproses langsung oleh server PHP sebelum ditampilkan ke peramban Anda.
            </p>
        </header>

        {{-- Statistik Outlet Hasil Pemrosesan Operator & Function PHP --}}
        <div class="outlet-stats-grid" aria-label="Ringkasan Statistik Outlet">
            <div class="stat-card">
                <span class="stat-label">Total Outlet</span>
                <strong class="stat-value">{{ $outletStats['total'] }}</strong>
                <span class="stat-desc">Cabang terdaftar</span>
            </div>
            <div class="stat-card stat-card--active">
                <span class="stat-label">Outlet Beroperasi</span>
                <strong class="stat-value">{{ $outletStats['active'] }}</strong>
                <span class="stat-desc">Melayani pencucian</span>
            </div>
            <div class="stat-card stat-card--inactive">
                <span class="stat-label">Tutup / Pemeliharaan</span>
                <strong class="stat-value">{{ $outletStats['inactive'] }}</strong>
                <span class="stat-desc">Pemeliharaan mesin</span>
            </div>
            <div class="stat-card stat-card--capacity">
                <span class="stat-label">Total Kapasitas Harian</span>
                <strong class="stat-value">{{ number_format($outletStats['total_capacity'], 0, ',', '.') }} kg</strong>
                <span class="stat-desc">Kapasitas seluruh cabang</span>
            </div>
        </div>

        {{-- Daftar Outlet yang Dirender Dinamis via Loop PHP (@foreach) --}}
        <div class="outlet-grid">
            @foreach ($outlets as $outlet)
                <article class="outlet-card {{ $outlet['is_active'] ? 'outlet-card--active' : 'outlet-card--closed' }}">
                    <div class="outlet-card__top">
                        <span class="outlet-number">Cabang #{{ $outlet['id'] }}</span>

                        {{-- Conditional Branching PHP (@if/@else) untuk Status Outlet --}}
                        @if ($outlet['is_active'])
                            <span class="status-pill status-pill--open">
                                <span class="status-indicator status-indicator--green" aria-hidden="true"></span>
                                Buka ({{ $outlet['opening_time'] }} - {{ $outlet['closing_time'] }})
                            </span>
                        @else
                            <span class="status-pill status-pill--closed">
                                <span class="status-indicator status-indicator--red" aria-hidden="true"></span>
                                Tutup Sementara
                            </span>
                        @endif
                    </div>

                    <h3 class="outlet-card__name">{{ $outlet['name'] }}</h3>

                    <address class="outlet-card__address">
                        <svg class="outlet-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                            <circle cx="12" cy="10" r="3"></circle>
                        </svg>
                        <span>{{ $outlet['address'] }}</span>
                    </address>

                    <div class="outlet-card__info">
                        <div class="info-row">
                            <span class="info-label">Kapasitas Harian:</span>
                            <strong class="info-data">{{ $outlet['capacity_kg'] }} kg / hari</strong>
                        </div>
                        <div class="info-row">
                            <span class="info-label">Kontak Telepon:</span>
                            <a href="tel:{{ preg_replace('/[^0-9]/', '', $outlet['phone']) }}" class="info-link">{{ $outlet['phone'] }}</a>
                        </div>
                    </div>

                    <div class="outlet-card__services">
                        <span class="services-title">Layanan Tersedia:</span>
                        <div class="service-tags">
                            @foreach ($outlet['services_available'] as $service)
                                <span class="service-tag">{{ $service }}</span>
                            @endforeach
                        </div>
                    </div>

                    <div class="outlet-card__footer">
                        @if ($outlet['is_active'])
                            <a
                                href="https://wa.me/{{ preg_replace('/[^0-9]/', '', $outlet['phone']) }}?text={{ rawurlencode('Halo ' . $outlet['name'] . ', saya ingin bertanya mengenai layanan laundry.') }}"
                                class="btn-outlet-action"
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                Hubungi Cabang Ini
                            </a>
                        @else
                            <button type="button" class="btn-outlet-action btn-outlet-action--disabled" disabled>
                                Cabang Sedang Tutup
                            </button>
                        @endif
                    </div>
                </article>
            @endforeach
        </div>

        {{-- Catatan Verifikasi Server-Side Processing untuk Demo Modul --}}
        <footer class="outlet-server-badge">
            <svg class="badge-icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="10"></circle>
                <path d="M12 16v-4"></path>
                <path d="M12 8h.01"></path>
            </svg>
            <p>
                <strong>Server-Side Processing Aktif:</strong> Halaman ini menggunakan PHP 8.4 untuk mendeklarasikan variabel array outlet, mengolah data statistik melalui fungsi logika, mengevaluasi status via kondisional, dan mencetak elemen HTML dinamis secara langsung ke browser.
            </p>
        </footer>
    </div>
</section>
