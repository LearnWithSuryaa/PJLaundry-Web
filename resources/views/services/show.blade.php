@extends('layouts.admin')

@section('title', $service->name . ' | PJ Laundry')
@section('container_class', 'program-admin__container--narrow')

@section('content')
    <a class="program-admin__back" href="{{ route('services.index') }}">Kembali ke daftar layanan</a>
    <article class="program-detail">
        <span class="order-badge {{ $service->is_active ? 'order-badge--ready' : 'order-badge--cancelled' }}">
            {{ $service->is_active ? 'Layanan aktif' : 'Layanan nonaktif' }}
        </span>
        <h1>{{ $service->name }}</h1>
        <p><strong>Kategori:</strong> {{ $service->category }}</p>
        <p>{{ $service->description }}</p>
        <strong class="program-detail__price">Rp {{ number_format($service->price, 0, ',', '.') }} / {{ $service->unit }}</strong>
        <span class="program-detail__meta">Estimasi: {{ $service->estimate }} · {{ $service->calculatable ? 'Tersedia di kalkulator' : 'Tidak masuk kalkulator' }}</span>
        <div class="program-admin__actions">
            <a class="program-admin__button" href="{{ route('services.edit', $service) }}">Edit Layanan</a>
            <form
                method="POST"
                action="{{ route('services.destroy', $service) }}"
                onsubmit="return confirm('Hapus layanan {{ addslashes($service->name) }}? Tindakan ini tidak dapat dibatalkan.');"
            >
                @csrf
                @method('DELETE')
                <button class="program-admin__action-danger" type="submit">Hapus Layanan</button>
            </form>
        </div>
    </article>
@endsection
