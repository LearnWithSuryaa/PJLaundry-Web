<!doctype html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="theme-color" content="#fff9d4">
    <meta name="description" content="Layanan laundry PJ Laundry di Bojonegoro Kota, Balen, dan Kapas.">
    <title>PJ Laundry | Cuci Bersih, Tanpa Drama</title>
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
        <p role="status">Memuat halaman PJ Laundry...</p>
    </div>
    <noscript>Aktifkan JavaScript untuk melihat katalog layanan dan kalkulator.</noscript>

    <div id="outlet-server-portal">
        @include('public.partials.outlet_section')
    </div>

</body>
</html>
