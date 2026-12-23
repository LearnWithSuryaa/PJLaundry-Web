<!doctype html>
<html lang="id">
<head>
    @include('public.partials.favicon')
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="description" content="{{ $description ?: 'Informasi layanan ' . $service->name . ' di PJ Laundry Bojonegoro.' }}">
    <link rel="canonical" href="{{ $canonicalUrl }}">
    <meta property="og:type" content="website">
    <meta property="og:title" content="{{ $service->name }} | PJ Laundry Bojonegoro">
    <meta property="og:description" content="{{ $description }}">
    <meta property="og:url" content="{{ $canonicalUrl }}">
    <title>{{ $service->name }} | PJ Laundry Bojonegoro</title>
    @vite('resources/css/app.css')
</head>
<body class="bg-butter text-ink">
    <header class="border-b border-ink/20 px-4 py-4 sm:px-6">
        <nav aria-label="Navigasi utama" class="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-4">
            <a href="{{ route('home') }}" class="flex items-center gap-2 font-bold no-underline">
                <img src="{{ $profile['logo_url'] }}" alt="" width="44" height="44" class="h-11 w-11 object-contain">
                PJ Laundry
            </a>
            <a href="{{ route('home') }}#layanan" class="font-semibold">Semua layanan</a>
        </nav>
    </header>
    <main class="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-16">
        <nav aria-label="Jejak halaman" class="mb-6 text-sm">
            <a href="{{ route('home') }}">Beranda</a> / <a href="{{ route('home') }}#layanan">Layanan</a> / <span aria-current="page">{{ $service->name }}</span>
        </nav>
        <article class="border border-ink/20 bg-paper p-5 sm:p-8">
            <p class="section-kicker">{{ $service->category }}</p>
            <h1 class="section-title">{{ $service->name }}</h1>
            <p class="mt-4 text-lg leading-relaxed">{{ $service->description }}</p>
            <dl class="mt-6 grid gap-4 border-y border-ink/20 py-4 sm:grid-cols-2">
                <div><dt class="text-sm font-semibold">Harga</dt><dd class="font-bold">Rp {{ number_format($service->price, 0, ',', '.') }} / {{ $service->unit }}</dd></div>
                <div><dt class="text-sm font-semibold">Estimasi pengerjaan</dt><dd class="font-bold">{{ $service->estimate }}</dd></div>
            </dl>
            @if ($service->features)
                <section class="mt-6">
                    <h2 class="font-display text-2xl font-semibold">Rincian layanan</h2>
                    <ul class="mt-2 list-disc pl-5">
                        @foreach ($service->features as $feature)
                            <li>{{ $feature }}</li>
                        @endforeach
                    </ul>
                </section>
            @endif
            <a href="{{ $profile['whatsapp_url'] }}" class="mt-6 inline-flex border-2 border-ink bg-laundry-blue px-4 py-3 font-bold no-underline">Tanya melalui WhatsApp</a>
        </article>
    </main>
    <footer class="border-t border-ink/20 px-4 py-6 sm:px-6">
        <div class="mx-auto max-w-4xl">
            <p class="font-bold">PJ Laundry</p>
            <address class="not-italic">{{ $profile['address'] }}</address>
        </div>
    </footer>
</body>
</html>
