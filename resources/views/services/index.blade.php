@extends('layouts.admin')

@section('title', 'Layanan | PJ Laundry')

@section('content')
    <div class="program-admin__heading">
        <div>
            <span class="program-eyebrow">DATA DATABASE</span>
            <h1>Layanan PJ Laundry</h1>
            <p>
                Kelola layanan yang ditampilkan pada halaman utama.
                @if ($services->isNotEmpty())
                    <strong>{{ $services->where('is_active', true)->count() }} aktif</strong> dari {{ $services->count() }} layanan.
                @endif
            </p>
        </div>
        <div class="program-admin__heading-actions">
            <a class="program-admin__button" href="{{ route('services.create') }}">Tambah Layanan</a>
        </div>
    </div>

    @if ($services->isEmpty())
        <div class="program-empty">
            <p>Belum ada data layanan.</p>
            <a class="program-admin__button" href="{{ route('services.create') }}">Tambah Layanan Pertama</a>
        </div>
    @else
        <div class="program-admin__table-wrap">
            <table class="program-admin__table">
                <thead>
                    <tr>
                        <th>Layanan</th>
                        <th>Harga</th>
                        <th>Status</th>
                        <th>Aksi</th>
                    </tr>
                </thead>
                <tbody>
                    @foreach ($services as $service)
                        <tr>
                            <td>
                                <strong>{{ $service->name }}</strong>
                                <span>{{ $service->category }}: {{ $service->description }}</span>
                            </td>
                            <td class="program-admin__nowrap">Rp {{ number_format($service->price, 0, ',', '.') }} / {{ $service->unit }}</td>
                            <td>
                                <span class="order-badge {{ $service->is_active ? 'order-badge--ready' : 'order-badge--cancelled' }}">
                                    {{ $service->is_active ? 'Aktif' : 'Nonaktif' }}
                                </span>
                            </td>
                            <td>
                                <div class="program-admin__actions">
                                    <a href="{{ route('services.show', $service) }}">Lihat</a>
                                    <a href="{{ route('services.edit', $service) }}">Edit</a>
                                    <form
                                        method="POST"
                                        action="{{ route('services.destroy', $service) }}"
                                        onsubmit="return confirm('Hapus layanan {{ addslashes($service->name) }}? Tindakan ini tidak dapat dibatalkan.');"
                                    >
                                        @csrf
                                        @method('DELETE')
                                        <button class="program-admin__action-danger" type="submit">Hapus</button>
                                    </form>
                                </div>
                            </td>
                        </tr>
                    @endforeach
                </tbody>
            </table>
        </div>
    @endif
@endsection
