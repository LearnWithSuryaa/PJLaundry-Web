<header class="border-b border-ink/15 bg-butter">
    <div class="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-10">
        <a href="#beranda" class="flex items-center gap-2 font-bold text-ink no-underline">
            <img src="{{ $profile['logo_url'] }}" alt="" width="44" height="44" class="h-11 w-11 object-contain">
            {{ $businessName }}
        </a>
        <nav aria-label="Navigasi utama" class="flex flex-wrap gap-4 text-sm font-semibold text-ink">
            <a href="#layanan">Layanan</a>
            <a href="#aturan-cuci">Aturan cuci</a>
            <a href="#alur">Alur</a>
            <a href="#faq">FAQ</a>
            <a href="#outlet">Outlet</a>
        </nav>
    </div>
</header>

<main id="konten" class="bg-butter text-ink">
    <section id="beranda" class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-10">
        <p class="section-kicker">Laundry dekat rumah di Bojonegoro</p>
        <h1 class="hero-title font-semibold">Laundry bersih, tanpa drama.</h1>
        <p class="brand-slogan brand-slogan--hero">{{ $tagline }}</p>
        <p class="mt-4 max-w-xl text-lg">Pilih layanan laundry sesuai kebutuhan Anda di outlet PJ Laundry Bojonegoro dan Balen.</p>
        <div class="mt-5 flex flex-wrap gap-4 font-bold">
            <a href="#layanan">Lihat layanan dan harga</a>
            <a href="{{ $profile['whatsapp_url'] }}">Pesan lewat WhatsApp</a>
        </div>
    </section>

    <section id="layanan" class="border-t border-ink/15 bg-paper px-4 py-12 sm:px-6 lg:px-10" aria-labelledby="services-heading">
        <div class="mx-auto max-w-7xl">
            <h2 id="services-heading" class="section-title">Layanan dan harga</h2>
            @forelse ($profile['services'] as $group)
                <section class="mt-6">
                    <h3 class="font-display text-2xl font-semibold">{{ $group['category'] }}</h3>
                    <div class="mt-3 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                        @foreach ($group['services'] as $service)
                            <article class="border border-ink/20 bg-butter p-4">
                                <h4 class="font-display text-xl font-semibold">
                                    @if ($service['url'])
                                        <a href="{{ $service['url'] }}">{{ $service['name'] }}</a>
                                    @else
                                        {{ $service['name'] }}
                                    @endif
                                </h4>
                                <p class="mt-1">{{ $service['details'] }}</p>
                                <p class="mt-3 font-bold">Rp {{ number_format($service['price'], 0, ',', '.') }} / {{ $service['unit'] }}</p>
                                <p class="text-sm">Estimasi: {{ $service['estimate'] }}</p>
                            </article>
                        @endforeach
                    </div>
                </section>
            @empty
                <p>Informasi layanan dapat ditanyakan melalui WhatsApp.</p>
            @endforelse
            @if ($profile['pickup_service'])
                <p class="mt-4">{{ $profile['pickup_service']['name'] }}: {{ $profile['pickup_service']['details'] }}</p>
            @endif
        </div>
    </section>

    <section id="aturan-cuci" class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-10" aria-labelledby="care-heading">
        <h2 id="care-heading" class="section-title">Panduan dan aturan cuci</h2>
        @foreach ($profile['care_flags'] as $flag)
            <article class="mt-4">
                <h3 class="font-display text-xl font-semibold">{{ $flag['title'] }}</h3>
                <p>{{ $flag['notice'] ?? implode(' ', $flag['handling']) }}</p>
            </article>
        @endforeach
    </section>

    <section id="alur" class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-10" aria-labelledby="process-heading">
        <h2 id="process-heading" class="section-title">Alur layanan</h2>
        <ol class="mt-4 grid gap-4">
            @foreach ($profile['process'] as $step)
                <li>
                    <h3 class="font-display text-xl font-semibold">{{ $step['title'] }}</h3>
                    <p>{{ $step['description'] }}</p>
                </li>
            @endforeach
        </ol>
    </section>

    <section id="faq" class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-10" aria-labelledby="faq-heading">
        <h2 id="faq-heading" class="section-title">Pertanyaan yang sering diajukan</h2>
        @foreach ($profile['faq'] as $item)
            <details class="mt-3 border-b border-ink/20 pb-3">
                <summary class="cursor-pointer font-bold">{{ $item['question'] }}</summary>
                <p class="mt-2">{{ $item['answer'] }}</p>
                @if (isset($item['details']))
                    <ul class="mt-2 list-disc pl-5">
                        @foreach ($item['details'] as $detail)
                            <li>{{ $detail }}</li>
                        @endforeach
                    </ul>
                @endif
            </details>
        @endforeach
    </section>
</main>

<footer class="border-t border-ink/20 bg-paper px-4 py-8 text-ink sm:px-6 lg:px-10">
    <div class="mx-auto max-w-7xl">
        <p class="font-bold">{{ $businessName }}</p>
        <address class="mt-2 not-italic">{{ $profile['address'] }}</address>
        <a href="{{ $profile['whatsapp_url'] }}" class="mt-2 inline-block font-semibold">Hubungi melalui WhatsApp</a>
    </div>
</footer>
