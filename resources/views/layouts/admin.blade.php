<!doctype html>
<html lang="id">
<head>
    @include('public.partials.favicon')
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="theme-color" content="#fff9d4">
    <title>@yield('title', 'Admin | PJ Laundry')</title>
    @vite('resources/js/entries/landing.jsx')
</head>
<body class="program-admin">
    <header class="admin-topbar">
        <div class="admin-topbar__inner">
            <a class="admin-topbar__brand" href="{{ auth()->check() && auth()->user()->role === 'admin' ? route('admin.orders.index') : route('home') }}">
                <img src="{{ route('assets.pj-laundry-logo') }}" alt="" width="34" height="34" class="admin-topbar__logo">
                <span class="admin-topbar__brand-text">
                    <strong>PJ Laundry</strong>
                    <small>Panel Admin</small>
                </span>
            </a>

            @if (auth()->check() && auth()->user()->role === 'admin')
                <nav class="admin-topbar__nav" aria-label="Navigasi admin">
                    <a
                        class="admin-topbar__link @if (request()->routeIs('admin.orders.*')) is-active @endif"
                        href="{{ route('admin.orders.index') }}"
                        @if (request()->routeIs('admin.orders.*')) aria-current="page" @endif
                    >
                        Pesanan
                    </a>
                    <a
                        class="admin-topbar__link @if (request()->routeIs('services.*')) is-active @endif"
                        href="{{ route('admin.orders.index', ['tab' => 'services']) }}"
                        @if (request()->routeIs('services.*')) aria-current="page" @endif
                    >
                        Layanan
                    </a>
                </nav>

                <div class="admin-topbar__meta">
                    <a class="admin-topbar__site-link" href="{{ route('home') }}">Lihat situs</a>
                    <form method="POST" action="{{ route('admin.logout') }}">
                        @csrf
                        <button class="admin-topbar__logout" type="submit">Keluar</button>
                    </form>
                </div>
            @else
                <div class="admin-topbar__meta">
                    <a class="admin-topbar__site-link" href="{{ route('home') }}">Kembali ke situs</a>
                </div>
            @endif
        </div>
    </header>

    <main class="program-admin__container @yield('container_class')">
        @if (session('status'))
            <p class="program-admin__notice" role="status">{{ session('status') }}</p>
        @endif

        @yield('content')
    </main>
</body>
</html>
