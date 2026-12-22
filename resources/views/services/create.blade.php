@extends('layouts.admin')

@section('title', 'Tambah Layanan | PJ Laundry')
@section('container_class', 'program-admin__container--narrow')

@section('content')
    <a class="program-admin__back" href="{{ route('services.index') }}">Kembali ke daftar layanan</a>
    <div class="program-admin__heading program-admin__heading--compact">
        <div>
            <span class="program-eyebrow">LAYANAN BARU</span>
            <h1>Tambah Layanan</h1>
        </div>
    </div>
    <form class="program-form" method="POST" action="{{ route('services.store') }}">
        @include('services._form', ['submitLabel' => 'Simpan Layanan'])
    </form>
@endsection
