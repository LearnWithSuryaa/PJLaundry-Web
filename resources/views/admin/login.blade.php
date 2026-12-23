<!doctype html>
<html lang="id">
<head>
    @include('public.partials.favicon')
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="theme-color" content="#fff9d4">
    <meta name="description" content="Login ke panel admin PJ Laundry.">
    <meta name="robots" content="noindex, nofollow">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>Masuk Admin | PJ Laundry</title>
    @viteReactRefresh
    @vite('resources/js/entries/staff-login.jsx')
</head>
<body>
    <div id="pj-staff-login-root" data-config="{{ \Illuminate\Support\Js::encode([
        'action' => route('admin.login.store'),
        'home' => route('home'),
        'logo' => asset('pj-laundry-logo.webp'),
        'email' => old('email', ''),
        'errors' => $errors->all(),
    ]) }}">
    <main class="login-page flex min-h-screen items-center justify-center bg-butter px-4 py-12">
        <div class="login-card w-full max-w-sm border border-ink/15 bg-paper p-8 shadow-[6px_8px_0_0_rgba(35,52,65,0.08)]">
            <div class="mb-8 text-center">
                <img
                    class="mx-auto mb-3 h-12 w-12 object-contain"
                    src="{{ route('assets.pj-laundry-logo') }}"
                    alt="Logo PJ Laundry"
                    width="48"
                    height="48"
                >
                <h1 class="font-display text-2xl font-semibold text-ink">
                    Masuk ke panel admin
                </h1>
                <p class="mt-1 text-sm text-ink/60">
                    Gunakan akun staf PJ Laundry untuk mengelola layanan dan pesanan.
                </p>
            </div>

            @if ($errors->any())
                <div
                    class="mb-5 border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700"
                    role="alert"
                >
                    {{ $errors->first() }}
                </div>
            @endif

            <form method="POST" action="{{ route('admin.login.store') }}">
                @csrf
                <div class="flex flex-col gap-4">
                    <div class="form-group">
                        <label
                            for="email"
                            class="mb-1 block text-sm font-semibold text-ink"
                        >
                            Email
                        </label>
                        <input
                            id="email"
                            type="email"
                            name="email"
                            value="{{ old('email') }}"
                            autocomplete="username"
                            class="login-input w-full border bg-white px-3 py-2.5 text-sm text-ink placeholder-ink/40 focus:outline-none focus:ring-2 focus:ring-laundry-blue {{ $errors->has('email') ? 'border-red-400' : 'border-ink/25' }}"
                            placeholder="admin@pjlaundry.id"
                            required
                            autofocus
                        >
                        @error('email')
                            <p class="mt-1 text-xs text-red-600">{{ $message }}</p>
                        @enderror
                    </div>

                    <div class="form-group">
                        <label
                            for="password"
                            class="mb-1 block text-sm font-semibold text-ink"
                        >
                            Password
                        </label>
                        <input
                            id="password"
                            type="password"
                            name="password"
                            autocomplete="current-password"
                            class="login-input w-full border bg-white px-3 py-2.5 text-sm text-ink placeholder-ink/40 focus:outline-none focus:ring-2 focus:ring-laundry-blue {{ $errors->has('password') ? 'border-red-400' : 'border-ink/25' }}"
                            placeholder="••••••••"
                            required
                        >
                        @error('password')
                            <p class="mt-1 text-xs text-red-600">{{ $message }}</p>
                        @enderror
                    </div>
                </div>

                <button
                    type="submit"
                    class="mt-6 inline-flex min-h-11 w-full items-center justify-center border-2 border-ink bg-ink px-4 py-2.5 text-sm font-bold text-white transition hover:bg-ink/85 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-laundry-blue"
                >
                    Masuk
                </button>
            </form>

            <p class="mt-6 text-center text-sm text-ink/60">
                <a
                    href="{{ route('home') }}"
                    class="font-semibold text-ink underline underline-offset-2 hover:no-underline"
                >
                    Kembali ke halaman utama
                </a>
            </p>
        </div>
    </main>
    </div>
</body>
</html>
