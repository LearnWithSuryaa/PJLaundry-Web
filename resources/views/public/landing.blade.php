<!doctype html>
<html lang="id">
<head>
    @include('public.partials.favicon')
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="theme-color" content="#fff9d4">
    <meta name="description" content="Lihat harga layanan cuci kiloan, satuan, karpet, dan sepatu PJ Laundry di Bojonegoro dan Balen. Cek lokasi serta jam operasional outlet.">
    <meta name="robots" content="index, follow">
    <link rel="canonical" href="{{ $canonicalUrl }}">
    <meta property="og:type" content="website">
    <meta property="og:locale" content="id_ID">
    <meta property="og:title" content="PJ Laundry Bojonegoro dan Balen | Layanan Laundry">
    <meta property="og:description" content="Lihat layanan, harga, dan informasi outlet PJ Laundry di Bojonegoro dan Balen.">
    <meta property="og:url" content="{{ $canonicalUrl }}">
    <title>PJ Laundry Bojonegoro dan Balen | Layanan Laundry</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    @viteReactRefresh
    @vite('resources/js/entries/landing.jsx')
</head>
<body>
    <div
        id="pj-laundry-root"
        data-profile="{{ \Illuminate\Support\Js::encode($profile) }}"
    >
        @include('public.partials.landing_content')
    </div>

    <div id="outlet-server-portal">
        @include('public.partials.outlet_section')
    </div>

</body>
</html>
