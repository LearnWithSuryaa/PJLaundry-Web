import { useCallback, useEffect, useState } from 'react';
import { authHeaders, clearAuth } from '../lib/auth.js';
import { formatPrice } from '../lib/money.js';

const STATUS_LABEL = {
    pending: 'Menunggu',
    confirmed: 'Dikonfirmasi',
    processing: 'Diproses',
    ready: 'Siap diambil',
    delivered: 'Selesai',
    cancelled: 'Dibatalkan',
};

const STATUS_CLASS = {
    pending: 'bg-yellow-100 text-yellow-800',
    confirmed: 'bg-blue-100 text-blue-800',
    processing: 'bg-sky-100 text-sky-800',
    ready: 'bg-green-100 text-green-800',
    delivered: 'bg-flag-green text-ink',
    cancelled: 'bg-flag-red text-red-800',
};

const ORDER_STEPS = ['pending', 'confirmed', 'processing', 'ready', 'delivered'];

function OrderTimeline({ status }) {
    if (status === 'cancelled') return <p className="mt-3 text-sm font-semibold text-red-700">Pesanan dibatalkan.</p>;
    const current = ORDER_STEPS.indexOf(status);
    if (current < 0) return null;
    return (
        <ol className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5" aria-label="Progres pesanan">
            {ORDER_STEPS.map((step, index) => (
                <li key={step} aria-current={index === current ? 'step' : undefined}
                    className={`border-t-2 pt-1 text-xs ${index <= current ? 'border-laundry-blue font-semibold text-ink' : 'border-ink/20 text-ink/50'}`}>
                    {STATUS_LABEL[step]}
                </li>
            ))}
        </ol>
    );
}

/**
 * Halaman pemesanan laundry.
 * Menampilkan form pesan baru + riwayat pesanan pengguna.
 *
 * @param {{ profile: object, user: object, onLogout: () => void }} props
 */
function OrderPage({ profile, user, onLogout }) {
    const [view, setView] = useState('new'); // 'new' | 'history'
    const [orders, setOrders] = useState([]);
    const [loadingOrders, setLoadingOrders] = useState(false);
    const [ordersError, setOrdersError] = useState('');

    // State form pesanan baru
    const allServices = profile.services.flatMap((group) => group.services);
    const bookableServices = allServices.filter((s) => s.id !== 'pickup');
    const pickupService = profile.pickup_service;

    const [selectedItems, setSelectedItems] = useState([]);
    const [pickupRequested, setPickupRequested] = useState(false);
    const [outlet, setOutlet] = useState('');
    const [notes, setNotes] = useState('');
    const [submitState, setSubmitState] = useState('idle'); // 'idle' | 'loading' | 'success' | 'error'
    const [submitError, setSubmitError] = useState('');
    const [lastOrder, setLastOrder] = useState(null);

    const fetchOrders = useCallback(async () => {
        setLoadingOrders(true);
        setOrdersError('');
        try {
            const response = await fetch('/api/v1/orders', {
                headers: { Accept: 'application/json', ...authHeaders() },
            });
            if (response.status === 401) {
                clearAuth();
                onLogout('Sesi login tidak valid atau telah berakhir. Silakan masuk kembali.');
                return;
            }
            if (!response.ok) throw new Error('Gagal mengambil data pesanan.');
            const data = await response.json();
            setOrders(data.orders ?? []);
        } catch (err) {
            setOrdersError(err.message || 'Terjadi kesalahan.');
        } finally {
            setLoadingOrders(false);
        }
    }, [onLogout]);

    useEffect(() => {
        fetchOrders();
    }, [view, fetchOrders]);

    // --- Form helpers ---

    function getQuantityConfig(service) {
        if (service.quantity_type === 'weight') return { label: 'Berat', unit: 'kg', min: 0.5, step: 0.5 };
        if (service.quantity_type === 'area') return { label: 'Luas', unit: 'm²', min: 1, step: 0.5 };
        if (service.quantity_type === 'pair') return { label: 'Jumlah', unit: 'pasang', min: 1, step: 1 };
        return { label: 'Jumlah', unit: 'pcs', min: 1, step: 1 };
    }

    function toggleService(service) {
        setSelectedItems((prev) => {
            const exists = prev.find((i) => i.serviceId === service.id);
            if (exists) {
                return prev.filter((i) => i.serviceId !== service.id);
            }
            const cfg = getQuantityConfig(service);
            return [...prev, { serviceId: service.id, quantity: cfg.min }];
        });
    }

    function updateQuantity(serviceId, value) {
        setSelectedItems((prev) =>
            prev.map((i) => (i.serviceId === serviceId ? { ...i, quantity: value } : i)),
        );
    }

    function getItem(serviceId) {
        return selectedItems.find((i) => i.serviceId === serviceId);
    }

    function calculateTotal() {
        let total = selectedItems.reduce((sum, item) => {
            const service = bookableServices.find((s) => s.id === item.serviceId);
            return sum + (service ? service.price * Number(item.quantity) : 0);
        }, 0);
        if (pickupRequested && pickupService) {
            total += pickupService.price;
        }
        return total;
    }

    async function handleSubmitOrder(event) {
        event.preventDefault();
        if (selectedItems.length === 0) return;

        setSubmitState('loading');
        setSubmitError('');

        const body = {
            outlet: outlet || undefined,
            items: selectedItems.map((item) => ({
                service_key: item.serviceId,
                quantity: Number(item.quantity),
            })),
            pickup_requested: pickupRequested,
            notes: notes || undefined,
        };

        try {
            const response = await fetch('/api/v1/orders', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    ...authHeaders(),
                },
                body: JSON.stringify(body),
            });

            if (response.status === 401) {
                clearAuth();
                onLogout('Sesi login tidak valid atau telah berakhir. Silakan masuk kembali.');
                return;
            }

            const data = await response.json();

            if (!response.ok) {
                setSubmitError(data.message || 'Gagal membuat pesanan.');
                setSubmitState('error');
                return;
            }

            setLastOrder(data.order);
            setSubmitState('success');
            setSelectedItems([]);
            setPickupRequested(false);
            setOutlet('');
            setNotes('');
        } catch {
            setSubmitError('Gagal terhubung ke server.');
            setSubmitState('error');
        }
    }

    async function handleLogout() {
        try {
            await fetch('/api/v1/auth/logout', {
                method: 'POST',
                headers: { Accept: 'application/json', ...authHeaders() },
            });
        } catch {
            // Lanjutkan meski request logout gagal
        } finally {
            clearAuth();
            onLogout();
        }
    }

    const total = calculateTotal();
    const outlets = profile.outlets ?? [];

    return (
        <div className="order-page min-h-screen bg-butter">
            {/* Topbar */}
            <header className="sticky top-0 z-40 border-b border-ink/15 bg-butter">
                <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
                    <div className="flex items-center gap-3">
                        {profile.logo_url && (
                            <img
                                className="h-8 w-8 object-contain"
                                src={profile.logo_url}
                                alt="Logo PJ Laundry"
                                width="32"
                                height="32"
                            />
                        )}
                        <span className="text-sm font-bold tracking-wide text-ink">
                            PJ <strong>LAUNDRY</strong>
                        </span>
                    </div>

                    <div className="flex items-center gap-3">
                        <span className="hidden text-sm text-ink/60 sm:block">
                            Halo, <strong className="text-ink">{user.name}</strong>
                        </span>
                        <button
                            type="button"
                            onClick={handleLogout}
                            className="inline-flex min-h-11 items-center border border-ink/30 px-3.5 py-2 text-xs font-semibold text-ink transition hover:bg-peach focus-visible:outline-2 focus-visible:outline-laundry-blue"
                        >
                            Keluar
                        </button>
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
                {view === 'new' && submitState === 'idle' && (
                    <section className="mb-6 border border-ink/20 bg-paper p-4 sm:p-5" aria-labelledby="customer-overview-title">
                        <h2 id="customer-overview-title" className="font-display text-xl font-semibold">Halo, {user.name}</h2>
                        <p className="mt-1 text-sm text-ink/70">Buat pesanan baru atau pantau cucian yang sedang berjalan.</p>
                        {orders.filter((order) => !['delivered', 'cancelled'].includes(order.status)).slice(0, 3).map((order) => (
                            <button key={order.id} type="button" onClick={() => setView('history')}
                                className="mt-3 flex min-h-11 w-full flex-wrap items-center justify-between gap-2 border-t border-ink/15 pt-3 text-left text-sm">
                                <strong>{order.order_number}</strong><span>{STATUS_LABEL[order.status] ?? order.status}</span>
                            </button>
                        ))}
                    </section>
                )}
                {/* Tab navigasi */}
                <div className="mb-8 flex flex-wrap gap-2 border-b border-ink/15">
                    {[
                        { key: 'new', label: 'Pesan Baru' },
                        { key: 'history', label: 'Riwayat Pesanan' },
                    ].map((tab) => (
                        <button
                            key={tab.key}
                            type="button"
                            onClick={() => setView(tab.key)}
                            className={`min-h-11 px-4 py-2.5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-laundry-blue ${
                                view === tab.key
                                    ? 'border-b-2 border-ink text-ink'
                                    : 'text-ink/50 hover:text-ink'
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* ===== TAB: PESAN BARU ===== */}
                {view === 'new' && (
                    <div>
                        {submitState === 'success' && lastOrder ? (
                            /* Konfirmasi pesanan berhasil */
                            <div className="mx-auto max-w-md border border-green-200 bg-flag-green p-8 text-center shadow-sm">
                                <div className="mb-4 text-4xl">✅</div>
                                <h2 className="font-display text-xl font-semibold text-ink">
                                    Pesanan diterima!
                                </h2>
                                <p className="mt-2 text-sm text-ink/70">
                                    Nomor pesananmu:
                                </p>
                                <p className="mt-1 font-mono text-lg font-bold text-ink">
                                    {lastOrder.order_number}
                                </p>
                                <p className="mt-3 text-sm text-ink/70">
                                    Total:{' '}
                                    <strong>{formatPrice(lastOrder.total_price)}</strong>
                                </p>
                                <p className="mt-2 text-sm text-ink/70">
                                    Outlet: <strong>{lastOrder.outlet}</strong>
                                </p>
                                <p className="mt-1 text-sm text-ink/70">
                                    Status: <strong>{STATUS_LABEL[lastOrder.status] ?? lastOrder.status}</strong>
                                </p>
                                <p className="mt-4 text-xs text-ink/50">
                                    Tim kami akan segera menghubungimu untuk konfirmasi.
                                </p>
                                <div className="mt-6 flex flex-col gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setSubmitState('idle')}
                                        className="border-2 border-ink bg-ink px-4 py-2.5 text-sm font-bold text-white hover:bg-ink/85"
                                    >
                                        Pesan Lagi
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setView('history')}
                                        className="border border-ink/30 px-4 py-2.5 text-sm font-semibold text-ink hover:bg-peach"
                                    >
                                        Lihat Riwayat
                                    </button>
                                </div>
                            </div>
                        ) : (
                            /* Form pesanan */
                            <form onSubmit={handleSubmitOrder}>
                                <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
                                    {/* Kolom kiri: pilih layanan */}
                                    <div>
                                        <h2 className="mb-4 font-display text-xl font-semibold text-ink">
                                            Pilih Layanan
                                        </h2>

                                        {profile.services.map((group) => (
                                            <div key={group.category} className="mb-6">
                                                <p className="mb-2 text-xs font-bold uppercase tracking-widest text-ink/50">
                                                    {group.category}
                                                </p>
                                                <div className="flex flex-col gap-2">
                                                    {group.services
                                                        .filter((s) => s.id !== 'pickup')
                                                        .map((service) => {
                                                            const item = getItem(service.id);
                                                            const isSelected = Boolean(item);
                                                            const cfg = getQuantityConfig(service);

                                                            return (
                                                                <div
                                                                    key={service.id}
                                                                    className={`service-card border p-4 transition ${
                                                                        isSelected
                                                                            ? 'border-ink bg-peach'
                                                                            : 'border-ink/20 bg-paper hover:border-ink/40'
                                                                    }`}
                                                                >
                                                                    <label className="flex cursor-pointer items-start gap-3">
                                                                        <input
                                                                            type="checkbox"
                                                                            className="mt-0.5 h-4 w-4 accent-ink"
                                                                            checked={isSelected}
                                                                            onChange={() =>
                                                                                toggleService(service)
                                                                            }
                                                                        />
                                                                        <div className="min-w-0 flex-1">
                                                                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                                                                                <span className="text-sm font-semibold text-ink">
                                                                                    {service.name}
                                                                                </span>
                                                                                <span className="shrink-0 text-sm font-bold text-[#276c98]">
                                                                                    {formatPrice(
                                                                                        service.price,
                                                                                    )}
                                                                                    <span className="font-normal text-ink/50">
                                                                                        /{service.unit}
                                                                                    </span>
                                                                                </span>
                                                                            </div>
                                                                            {service.details && (
                                                                                <p className="mt-0.5 text-xs text-ink/55">
                                                                                    {service.details}
                                                                                </p>
                                                                            )}
                                                                        </div>
                                                                    </label>

                                                                    {isSelected && (
                                                                        <div className="mt-3 flex items-center gap-2 pl-7">
                                                                            <label
                                                                                htmlFor={`qty-${service.id}`}
                                                                                className="text-xs font-semibold text-ink/70"
                                                                            >
                                                                                {cfg.label}:
                                                                            </label>
                                                                            <input
                                                                                id={`qty-${service.id}`}
                                                                                type="number"
                                                                                min={cfg.min}
                                                                                step={cfg.step}
                                                                                value={item?.quantity ?? cfg.min}
                                                                                onChange={(e) =>
                                                                                    updateQuantity(
                                                                                        service.id,
                                                                                        e.target.value,
                                                                                    )
                                                                                }
                                                                                className="min-h-11 w-24 border border-ink/30 bg-white px-2.5 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-laundry-blue"
                                                                            />
                                                                            <span className="text-xs text-ink/50">
                                                                                {cfg.unit}
                                                                            </span>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            );
                                                        })}
                                                </div>
                                            </div>
                                        ))}

                                        {/* Jemput */}
                                        {pickupService && (
                                            <div
                                                className={`border p-4 transition ${pickupRequested ? 'border-ink bg-sky' : 'border-ink/20 bg-paper hover:border-ink/40'}`}
                                            >
                                                <label className="flex cursor-pointer items-center gap-3">
                                                    <input
                                                        type="checkbox"
                                                        className="h-4 w-4 accent-ink"
                                                        checked={pickupRequested}
                                                        onChange={(e) =>
                                                            setPickupRequested(e.target.checked)
                                                        }
                                                    />
                                                    <div className="min-w-0 flex-1">
                                                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                                                            <span className="text-sm font-semibold text-ink">
                                                                {pickupService.name}
                                                            </span>
                                                            <span className="text-sm font-bold text-[#276c98]">
                                                                +{formatPrice(pickupService.price)}
                                                            </span>
                                                        </div>
                                                        {pickupService.details && (
                                                            <p className="mt-0.5 text-xs text-ink/55">
                                                                {pickupService.details}
                                                            </p>
                                                        )}
                                                    </div>
                                                </label>
                                            </div>
                                        )}
                                    </div>

                                    {/* Kolom kanan: ringkasan & detail tambahan */}
                                    <div className="lg:sticky lg:top-24 lg:self-start">
                                        <div className="border border-ink/15 bg-paper p-5 shadow-[4px_6px_0_0_rgba(35,52,65,0.07)]">
                                            <h2 className="mb-4 font-display text-lg font-semibold text-ink">
                                                Ringkasan
                                            </h2>

                                            {selectedItems.length === 0 && !pickupRequested ? (
                                                <p className="text-sm text-ink/40">
                                                    Belum ada layanan dipilih.
                                                </p>
                                            ) : (
                                                <ul className="mb-4 flex flex-col gap-2 text-sm">
                                                    {selectedItems.map((item) => {
                                                        const service = bookableServices.find(
                                                            (s) => s.id === item.serviceId,
                                                        );
                                                        if (!service) return null;
                                                        const qty = Number(item.quantity);
                                                        return (
                                                            <li
                                                                key={item.serviceId}
                                                                className="flex justify-between gap-2"
                                                            >
                                                                <span className="text-ink/70">
                                                                    {service.name} ×{qty}{' '}
                                                                    {service.unit}
                                                                </span>
                                                                <span className="font-semibold text-ink">
                                                                    {formatPrice(
                                                                        service.price * qty,
                                                                    )}
                                                                </span>
                                                            </li>
                                                        );
                                                    })}
                                                    {pickupRequested && pickupService && (
                                                        <li className="flex justify-between gap-2">
                                                            <span className="text-ink/70">
                                                                {pickupService.name}
                                                            </span>
                                                            <span className="font-semibold text-ink">
                                                                +{formatPrice(pickupService.price)}
                                                            </span>
                                                        </li>
                                                    )}
                                                </ul>
                                            )}

                                            <div className="border-t border-ink/15 pt-3">
                                                <div className="flex justify-between text-base font-bold text-ink">
                                                    <span>Estimasi total</span>
                                                    <span>{formatPrice(total)}</span>
                                                </div>
                                                <p className="mt-1 text-xs text-ink/40">
                                                    *Harga final dikonfirmasi saat cucian ditimbang.
                                                </p>
                                            </div>

                                            {/* Outlet */}
                                            {outlets.length > 0 && (
                                                <div className="mt-5">
                                                    <label
                                                        htmlFor="order-outlet"
                                                        className="mb-1 block text-xs font-semibold text-ink"
                                                    >
                                                        Outlet tujuan
                                                    </label>
                                                    <select
                                                        id="order-outlet"
                                                        value={outlet}
                                                        required
                                                        onChange={(e) => setOutlet(e.target.value)}
                                                        className="min-h-11 w-full border border-ink/25 bg-white px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-laundry-blue"
                                                    >
                                                        <option value="" disabled>
                                                            -- Pilih outlet --
                                                        </option>
                                                        {outlets
                                                            .filter((o) => o.is_active)
                                                            .map((o) => (
                                                                <option key={o.id} value={o.name}>
                                                                    {o.name}
                                                                </option>
                                                            ))}
                                                    </select>
                                                    <p className="mt-1 text-xs text-ink/60">
                                                        Pesanan hanya dapat dikirim ke outlet yang sedang beroperasi.
                                                    </p>
                                                </div>
                                            )}

                                            {/* Catatan */}
                                            <div className="mt-4">
                                                <label
                                                    htmlFor="order-notes"
                                                    className="mb-1 block text-xs font-semibold text-ink"
                                                >
                                                    Catatan{' '}
                                                    <span className="font-normal text-ink/40">
                                                        (opsional)
                                                    </span>
                                                </label>
                                                <textarea
                                                    id="order-notes"
                                                    rows={3}
                                                    value={notes}
                                                    onChange={(e) => setNotes(e.target.value)}
                                                    placeholder="Instruksi khusus, alergi deterjen, dll."
                                                    className="w-full resize-y border border-ink/25 bg-white px-3 py-2 text-sm text-ink placeholder-ink/35 focus:outline-none focus:ring-2 focus:ring-laundry-blue"
                                                />
                                            </div>

                                            {submitError && (
                                                <p className="mt-3 text-xs text-red-600">
                                                    {submitError}
                                                </p>
                                            )}

                                            <button
                                                type="submit"
                                                disabled={
                                                    selectedItems.length === 0 ||
                                                    submitState === 'loading'
                                                }
                                                className="mt-5 inline-flex min-h-11 w-full items-center justify-center border-2 border-ink bg-ink px-4 py-2.5 text-sm font-bold text-white transition hover:bg-ink/85 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-laundry-blue disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                                {submitState === 'loading'
                                                    ? 'Mengirim pesanan...'
                                                    : 'Kirim Pesanan'}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </form>
                        )}
                    </div>
                )}

                {/* ===== TAB: RIWAYAT ===== */}
                {view === 'history' && (
                    <div>
                        <h2 className="mb-6 font-display text-xl font-semibold text-ink">
                            Riwayat Pesanan
                        </h2>

                        {loadingOrders && (
                            <p className="text-sm text-ink/50">Memuat pesanan...</p>
                        )}
                        {ordersError && (
                            <p className="text-sm text-red-600">{ordersError}</p>
                        )}
                        {!loadingOrders && !ordersError && orders.length === 0 && (
                            <p className="text-sm text-ink/50">
                                Belum ada riwayat pesanan.
                            </p>
                        )}

                        <div className="flex flex-col gap-4">
                            {orders.map((order) => (
                                <div
                                    key={order.id}
                                    className="border border-ink/15 bg-paper p-5 shadow-[2px_4px_0_0_rgba(35,52,65,0.06)]"
                                >
                                    <div className="flex flex-wrap items-start justify-between gap-2">
                                        <div>
                                            <p className="font-mono text-sm font-bold text-ink">
                                                {order.order_number}
                                            </p>
                                            <p className="text-xs text-ink/50">
                                                {order.created_at
                                                    ? new Date(order.created_at).toLocaleDateString(
                                                          'id-ID',
                                                          {
                                                              day: 'numeric',
                                                              month: 'long',
                                                              year: 'numeric',
                                                          },
                                                      )
                                                    : ''}
                                            </p>
                                        </div>
                                        <span
                                            className={`rounded-sm px-2.5 py-1 text-xs font-semibold ${STATUS_CLASS[order.status] ?? 'bg-gray-100 text-gray-700'}`}
                                        >
                                            {STATUS_LABEL[order.status] ?? order.status}
                                        </span>
                                    </div>

                                    <ul className="mt-3 flex flex-col gap-1 text-sm text-ink/70">
                                        {(order.items ?? []).map((item, idx) => (
                                            <li key={idx} className="flex justify-between gap-2">
                                                <span className="min-w-0">
                                                    {item.name} × {item.quantity} {item.unit}
                                                </span>
                                                <span className="shrink-0 font-semibold text-ink">
                                                    {formatPrice(item.subtotal)}
                                                </span>
                                            </li>
                                        ))}
                                        {order.pickup_requested && (
                                            <li className="flex justify-between gap-2">
                                                <span>Jemput</span>
                                                <span className="font-semibold text-ink">—</span>
                                            </li>
                                        )}
                                    </ul>

                                    <div className="mt-3 flex items-center justify-between border-t border-ink/10 pt-3">
                                        <span className="text-xs text-ink/50">
                                            {order.outlet || 'Outlet belum dipilih'}
                                        </span>
                                        <span className="text-sm font-bold text-ink">
                                            {formatPrice(order.total_price)}
                                        </span>
                                    </div>
                                    <OrderTimeline status={order.status} />
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}

export default OrderPage;
