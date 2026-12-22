@extends('layouts.admin')

@section('title', 'Edit ' . $service->name . ' | PJ Laundry')
@section('container_class', 'program-admin__container--narrow')

@section('content')
    <a class="program-admin__back" href="{{ route('services.index') }}">Kembali ke daftar layanan</a>
    <div class="program-admin__heading program-admin__heading--compact">
        <div>
            <span class="program-eyebrow">PERBARUI LAYANAN</span>
            <h1>Edit Layanan</h1>
        </div>
    </div>
    <form class="program-form" method="POST" action="{{ route('services.update', $service) }}">
        @method('PUT')
        @include('services._form', ['submitLabel' => 'Simpan Perubahan'])
    </form>
@endsection
