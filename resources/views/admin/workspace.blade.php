<!doctype html>
<html lang="id">
<head>
    @include('public.partials.favicon')
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="theme-color" content="#fff9d4">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <meta name="robots" content="noindex, nofollow">
    <title>Panel Operasional | PJ Laundry</title>
    @viteReactRefresh
    @vite('resources/js/entries/workspace.jsx')
</head>
<body class="workspace-body">
    <div id="pj-workspace-root"></div>
    @php
        $workspaceData['flash'] = session('status');
        $workspaceData['errors'] = $errors->all();
        $workspaceData['oldService'] = old('workspace_return') === 'services' && $errors->any()
            ? [
                'id' => old('service_id'),
                'name' => old('name'),
                'category' => old('category'),
                'description' => old('description'),
                'price' => old('price'),
                'unit' => old('unit'),
                'quantity_type' => old('quantity_type'),
                'estimate' => old('estimate'),
                'calculatable' => (bool) old('calculatable', false),
                'is_active' => (bool) old('is_active', false),
            ] : null;
    @endphp
    <script id="pj-workspace-data" type="application/json">@json($workspaceData)</script>
    <noscript>
        <p>Aktifkan JavaScript untuk membuka dashboard. <a href="{{ request()->fullUrlWithQuery(['classic' => 1]) }}">Buka tampilan tabel</a></p>
    </noscript>
</body>
</html>
