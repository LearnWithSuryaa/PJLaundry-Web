@extends('layouts.admin')

@section('title', 'Pesanan | PJ Laundry')

@section('content')
    <div class="program-admin__heading">
        <div>
            <span class="program-eyebrow">OPERASIONAL PJ LAUNDRY</span>
            <h1>Pesanan pelanggan</h1>
            <p>
                Pantau antrean, periksa rincian item, dan perbarui status pengerjaan.
                @if ($pickupCount > 0)
                    <strong>{{ $pickupCount }} pesanan aktif meminta antar-jemput.</strong>
                @endif
            </p>
        </div>
    </div>

    @if ($errors->any())
        <p class="program-admin__notice program-admin__notice--error" role="alert">
            {{ $errors->first() }}
        </p>
    @endif

    <section class="admin-stats" aria-label="Ringkasan pesanan">
        <a class="admin-stat-card @if ($selectedStatus === '') is-active @endif" href="{{ route('admin.orders.index', array_filter(['q' => $search])) }}">
            <span class="admin-stat-card__label">Total pesanan</span>
            <strong class="admin-stat-card__value">{{ number_format($totalOrders, 0, ',', '.') }}</strong>
        </a>
        <a class="admin-stat-card admin-stat-card--pending @if ($selectedStatus === 'pending') is-active @endif" href="{{ route('admin.orders.index', array_filter(['filter' => 'pending', 'q' => $search])) }}">
            <span class="admin-stat-card__label">Menunggu konfirmasi</span>
            <strong class="admin-stat-card__value">{{ number_format($statusCounts['pending'] ?? 0, 0, ',', '.') }}</strong>
        </a>
        <a class="admin-stat-card admin-stat-card--processing @if ($selectedStatus === 'processing') is-active @endif" href="{{ route('admin.orders.index', array_filter(['filter' => 'processing', 'q' => $search])) }}">
            <span class="admin-stat-card__label">Sedang diproses</span>
            <strong class="admin-stat-card__value">{{ number_format($statusCounts['processing'] ?? 0, 0, ',', '.') }}</strong>
        </a>
        <a class="admin-stat-card admin-stat-card--ready @if ($selectedStatus === 'ready') is-active @endif" href="{{ route('admin.orders.index', array_filter(['filter' => 'ready', 'q' => $search])) }}">
            <span class="admin-stat-card__label">Siap diambil</span>
            <strong class="admin-stat-card__value">{{ number_format($statusCounts['ready'] ?? 0, 0, ',', '.') }}</strong>
        </a>
    </section>

    <div class="admin-toolbar">
        <nav class="admin-status-tabs" aria-label="Filter status pesanan">
            <a
                class="admin-status-tab @if ($selectedStatus === '') is-active @endif"
                href="{{ route('admin.orders.index', array_filter(['q' => $search])) }}"
                @if ($selectedStatus === '') aria-current="true" @endif
            >
                Semua <span>{{ $totalOrders }}</span>
            </a>
            @foreach ($statuses as $value => $label)
                <a
                    class="admin-status-tab @if ($selectedStatus === $value) is-active @endif"
                    href="{{ route('admin.orders.index', array_filter(['filter' => $value, 'q' => $search])) }}"
                    @if ($selectedStatus === $value) aria-current="true" @endif
                >
                    {{ $label }} <span>{{ $statusCounts[$value] ?? 0 }}</span>
                </a>
            @endforeach
        </nav>

        <form method="GET" action="{{ route('admin.orders.index') }}" class="admin-search">
            @if ($selectedStatus !== '')
                <input type="hidden" name="filter" value="{{ $selectedStatus }}">
            @endif
            <label for="q" class="sr-only">Cari pesanan</label>
            <input id="q" name="q" type="search" value="{{ $search }}" placeholder="Cari no. pesanan, nama, atau email">
            <button class="program-admin__button" type="submit">Cari</button>
            @if ($search !== '' || $selectedStatus !== '')
                <a class="admin-search__reset" href="{{ route('admin.orders.index') }}">Reset</a>
            @endif
        </form>
    </div>

    @if ($orders->isEmpty())
        <div class="program-empty">
            <p>Belum ada pesanan yang cocok dengan filter atau pencarian ini.</p>
            @if ($search !== '' || $selectedStatus !== '')
                <a class="program-admin__button" href="{{ route('admin.orders.index') }}">Tampilkan semua pesanan</a>
            @endif
        </div>
    @else
        <div class="order-list-head" aria-hidden="true">
            <span>Pesanan</span>
            <span>Pelanggan</span>
            <span>Outlet</span>
            <span>Total</span>
            <span>Status</span>
            <span>Rincian</span>
        </div>

        <div class="order-list">
            @foreach ($orders as $order)
                <details class="order-row">
                    <summary class="order-row__summary">
                        <div class="order-row__cell order-row__primary">
                            <span class="program-eyebrow">{{ $order->order_number }}</span>
                            <span class="order-row__meta">{{ $order->created_at->format('d M Y, H:i') }}</span>
                        </div>
                        <div class="order-row__cell">
                            <strong class="order-row__customer">{{ $order->user->name }}</strong>
                            <span class="order-row__meta">{{ $order->user->email }}</span>
                        </div>
                        <div class="order-row__cell">
                            <span>{{ $order->outlet }}</span>
                            @if ($order->pickup_requested)
                                <span class="order-row__pickup">Antar-jemput</span>
                            @endif
                        </div>
                        <div class="order-row__cell order-row__price">
                            <strong>Rp {{ number_format($order->total_price, 0, ',', '.') }}</strong>
                        </div>
                        <div class="order-row__cell">
                            <span class="order-badge order-badge--{{ $order->status }}">
                                {{ $statuses[$order->status] ?? $order->status }}
                            </span>
                        </div>
                        <div class="order-row__cell order-row__toggle">
                            <span class="order-row__toggle-closed">Buka</span>
                            <span class="order-row__toggle-open">Tutup</span>
                        </div>
                    </summary>

                    <div class="order-row__body">
                        <dl class="order-row__details">
                            <div>
                                <dt>Kontak</dt>
                                <dd>{{ $order->user->email }}@if ($order->user->phone) · {{ $order->user->phone }}@endif</dd>
                            </div>
                            <div>
                                <dt>Antar-jemput</dt>
                                <dd>{{ $order->pickup_requested ? 'Diminta' : 'Tidak diminta' }}</dd>
                            </div>
                            @if ($order->notes)
                                <div class="order-row__notes">
                                    <dt>Catatan pelanggan</dt>
                                    <dd>{{ $order->notes }}</dd>
                                </div>
                            @endif
                        </dl>

                        <ul class="program-order-items">
                            @foreach ($order->items as $item)
                                <li>
                                    <span>{{ $item['name'] }} · {{ $item['quantity'] }} {{ $item['unit'] }}</span>
                                    <strong>Rp {{ number_format($item['subtotal'], 0, ',', '.') }}</strong>
                                </li>
                            @endforeach
                        </ul>

                        <form method="POST" action="{{ route('admin.orders.update', $order) }}" class="program-order-status">
                            @csrf
                            @method('PATCH')
                            <input type="hidden" name="filter" value="{{ $selectedStatus }}">
                            <input type="hidden" name="q" value="{{ $search }}">
                            <input type="hidden" name="page" value="{{ $orders->currentPage() }}">
                            <label for="status-{{ $order->id }}">Perbarui status</label>
                            <select id="status-{{ $order->id }}" name="status">
                                @foreach ($statuses as $value => $label)
                                    <option value="{{ $value }}" @selected($order->status === $value)>{{ $label }}</option>
                                @endforeach
                            </select>
                            <button class="program-admin__button" type="submit">Simpan status</button>
                        </form>
                    </div>
                </details>
            @endforeach
        </div>

        <div class="program-pagination">
            {{ $orders->links('vendor.pagination.admin') }}
        </div>
    @endif
@endsection
