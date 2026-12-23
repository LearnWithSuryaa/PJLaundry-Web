<!doctype html>
<html lang="id">
<head>
    @include('public.partials.favicon')
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="theme-color" content="#fff9d4">
    <meta name="description" content="Pesan layanan laundry PJ Laundry secara online.">
    <meta name="robots" content="noindex, follow">
    <title>Pemesanan | PJ Laundry</title>
    @viteReactRefresh
    @vite('resources/js/entries/order.jsx')
</head>
<body>
    <div
        id="pj-laundry-order-root"
        data-profile="{{ \Illuminate\Support\Js::encode($profile) }}"
    >
        <p role="status">Memuat halaman pemesanan...</p>
    </div>
    <noscript>Aktifkan JavaScript untuk menggunakan halaman pemesanan.</noscript>
</body>
</html>
