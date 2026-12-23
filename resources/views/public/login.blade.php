<!doctype html>
<html lang="id">
<head>
    @include('public.partials.favicon')
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="theme-color" content="#fff9d4">
    <meta name="description" content="Login ke akun PJ Laundry Anda.">
    <meta name="robots" content="noindex, follow">
    <title>Masuk | PJ Laundry</title>
    @viteReactRefresh
    @vite('resources/js/entries/login.jsx')
</head>
<body>
    <div
        id="pj-laundry-login-root"
        data-logo-url="{{ asset('pj-laundry-logo.webp') }}"
    >
        <p role="status">Memuat halaman login PJ Laundry...</p>
    </div>
    <noscript>Aktifkan JavaScript untuk menggunakan halaman ini.</noscript>
</body>
</html>
