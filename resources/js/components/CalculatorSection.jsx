import { useId } from 'react';
import { BedDouble, Footprints, Layers, Shirt, WashingMachine, Zap, Star } from 'lucide-react';
import { formatPrice } from '../lib/money.js';
import FullScreenSection from './FullScreenSection.jsx';

/* Ikon per layanan — dipilih berdasarkan relevansi konten, bukan dekorasi (R-04) */
const SERVICE_ICONS = {
    regular:         WashingMachine,
    express:         Zap,
    premium:         Star,
    shirt:           Shirt,
    dress:           Shirt,
    blazer:          Shirt,
    bedding:         BedDouble,
    'small-carpet':  Layers,
    'large-carpet':  Layers,
    'regular-shoes': Footprints,
    'premium-shoes': Footprints,
};

const DEFAULT_ICON = WashingMachine;

function ServiceCard({ service, isSelected, onSelect }) {
    const Icon = SERVICE_ICONS[service.id] ?? DEFAULT_ICON;

    return (
        <button
            type="button"
            onClick={() => onSelect(service.id)}
            aria-pressed={isSelected}
            className={`group relative flex flex-col gap-1.5 border-2 px-3 py-3 text-left transition-all duration-150 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-laundry-blue active:scale-[0.98] ${
                isSelected
                    ? 'border-ink bg-laundry-blue text-ink shadow-[3px_3px_0_#233441]'
                    : 'border-ink/30 bg-paper text-ink hover:border-ink/60 hover:bg-butter'
            }`}
        >
            <Icon className="h-5 w-5 stroke-[1.8]" aria-hidden="true" />
            <span className="text-xs font-bold leading-tight">{service.name}</span>
            <span className={`text-xs font-semibold ${isSelected ? 'text-ink/70' : 'text-ink/55'}`}>
                {formatPrice(service.price)} / {service.unit}
            </span>
            {isSelected && (
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-ink" aria-hidden="true" />
            )}
        </button>
    );
}

function QuantityStepper({ id, label, unit, value, min, step, onChange }) {
    const numVal = Number(value) || 0;

    function decrement() {
        const next = Math.max(min, Math.round((numVal - step) * 100) / 100);
        onChange(String(next));
    }

    function increment() {
        const next = Math.round((numVal + step) * 100) / 100;
        onChange(String(next));
    }

    return (
        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-2">
            <label htmlFor={id} className="min-w-0 wrap-break-word text-sm font-bold">
                {label}
                <span className="ml-1.5 text-xs font-semibold text-ink/55">({unit})</span>
            </label>
            <div className="flex min-w-0 items-center border-2 border-ink/30 bg-paper focus-within:border-ink/60">
                <button
                    type="button"
                    onClick={decrement}
                    aria-label={`Kurangi ${label}`}
                    className="flex h-12 w-12 shrink-0 items-center justify-center border-r border-ink/20 text-xl font-bold text-ink/60 transition hover:bg-butter hover:text-ink focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-laundry-blue active:scale-95"
                >
                    −
                </button>
                <input
                    id={id}
                    type="number"
                    inputMode="decimal"
                    min={min}
                    step={step}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    className="h-12 min-w-0 flex-1 bg-transparent text-center text-lg font-bold text-ink focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                />
                <button
                    type="button"
                    onClick={increment}
                    aria-label={`Tambah ${label}`}
                    className="flex h-12 w-12 shrink-0 items-center justify-center border-l border-ink/20 text-xl font-bold text-ink/60 transition hover:bg-butter hover:text-ink focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-laundry-blue active:scale-95"
                >
                    +
                </button>
            </div>
        </div>
    );
}

function CalculatorSection({
    profile,
    items,
    selectedServiceIds,
    pickupSelected,
    estimate,
    orderUrl,
    canOrder,
    onServiceChange,
    onQuantityChange,
    onRemoveService,
    onPickupChange,
}) {
    const calculatorId = useId();
    const allCalculatable = profile.services.flatMap((g) =>
        g.services.filter((s) => s.calculatable)
    );

    if (allCalculatable.length === 0) {
        return (
            <FullScreenSection id="kalkulator" className="bg-[#315c70] py-14 text-white sm:py-20">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
                    <div className="mb-10 max-w-xl">
                        <p className="section-kicker text-white/70">Hitung sebelum order</p>
                        <h2 className="section-title text-white">Estimasi biaya</h2>
                    </div>
                    <p role="status" className="border border-white/20 bg-white/5 p-5 text-sm text-white/80">
                        Belum ada layanan yang tersedia untuk dihitung. Silakan hubungi PJ Laundry untuk informasi harga.
                    </p>
                </div>
            </FullScreenSection>
        );
    }

    return (
        <FullScreenSection id="kalkulator" className="bg-[#315c70] py-14 text-white sm:py-20">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">

                {/* Heading */}
                <div className="mb-10 max-w-xl sm:mb-12">
                    <p className="section-kicker text-white/70">Hitung sebelum order</p>
                    <h2 className="section-title text-white">Estimasi biaya</h2>
                    <p className="section-description section-description--inverse mt-3">
                        Pilih layanan, masukkan jumlah, dan lihat perkiraan biaya secara langsung. Pesan lewat WhatsApp setelah selesai.
                    </p>
                </div>

                <div className="grid gap-6 lg:grid-cols-[1fr_380px] lg:items-start">

                    {/* Panel Kiri: Input */}
                    <div className="grid gap-6">

                        {/* Pilih Layanan */}
                        <fieldset className="rounded-none border border-white/20 bg-white/5 p-5 sm:p-6">
                            <legend className="mb-4 px-1 text-sm font-bold text-white/90">
                                Tambahkan layanan
                            </legend>
                            <p className="mb-4 text-sm text-white/70">
                                Pilih satu atau beberapa layanan. Jumlah setiap layanan diatur terpisah.
                            </p>
                            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
                                {allCalculatable.map((service) => (
                                    <ServiceCard
                                        key={service.id}
                                        service={service}
                                        isSelected={selectedServiceIds.includes(service.id)}
                                        onSelect={onServiceChange}
                                    />
                                ))}
                            </div>
                        </fieldset>

                        <section aria-labelledby={`${calculatorId}-items-title`} className="border border-white/20 bg-white/5 p-5 sm:p-6">
                            <h3 id={`${calculatorId}-items-title`} className="mb-4 text-sm font-bold text-white/90">
                                Jumlah tiap layanan
                            </h3>
                            {items.length === 0 ? (
                                <p role="status" className="border border-dashed border-white/25 p-4 text-sm text-white/70">
                                    Belum ada layanan di pesanan. Pilih layanan di atas untuk mulai menghitung.
                                </p>
                            ) : (
                                <ul className="grid gap-3">
                                    {items.map(({ service, quantity, quantityConfig }) => (
                                        <li key={service.id} className="grid gap-4 border border-white/20 bg-white/5 p-4 sm:grid-cols-[minmax(0,1fr)_minmax(13rem,0.8fr)_auto] sm:items-center">
                                            <div className="min-w-0">
                                                <h4 className="font-bold text-white">{service.name}</h4>
                                                <p className="mt-1 text-xs text-white/65">
                                                    {formatPrice(service.price)} / {service.unit}
                                                    {service.estimate ? ` · Selesai ${service.estimate}` : ''}
                                                </p>
                                            </div>
                                            <div className="min-w-0">
                                                <QuantityStepper
                                                    id={`${calculatorId}-${service.id}-qty`}
                                                    label={quantityConfig.label}
                                                    unit={quantityConfig.unit}
                                                    value={quantity}
                                                    min={quantityConfig.min}
                                                    step={quantityConfig.step}
                                                    onChange={(nextQuantity) => onQuantityChange(service.id, nextQuantity)}
                                                />
                                                <p className="mt-2 text-xs text-white/55">
                                                    Minimal {quantityConfig.min} {quantityConfig.unit}
                                                </p>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => onRemoveService(service.id)}
                                                aria-label={`Hapus ${service.name} dari pesanan`}
                                                className="min-h-11 border border-white/35 px-3 py-2 text-sm font-bold text-white hover:bg-white/10 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-laundry-blue sm:justify-self-end"
                                            >
                                                Hapus
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </section>

                        {/* Toggle Antar-Jemput */}
                        <label className={`flex flex-col justify-between gap-4 border border-white/20 bg-white/5 p-5 transition has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-laundry-blue ${items.length > 0 ? 'cursor-pointer hover:bg-white/10' : 'cursor-not-allowed opacity-65'}`}>
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <p className="text-sm font-bold text-white">
                                        {profile.pickup_service.name}
                                    </p>
                                    <p className="mt-1 text-xs text-white/85">
                                        Zona 3–5 km: Rp5.000 per perjalanan, estimasi {formatPrice(profile.pickup_service.price * 2)} pulang-pergi.
                                    </p>
                                </div>
                                <div
                                    aria-hidden="true"
                                    className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full border-2 transition-colors duration-200 ${
                                        pickupSelected ? 'border-laundry-blue bg-laundry-blue' : 'border-white/30 bg-white/10'
                                    }`}
                                >
                                    <span
                                        className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform duration-200 ${
                                            pickupSelected ? 'translate-x-5' : 'translate-x-0.5'
                                        }`}
                                    />
                                </div>
                            </div>
                            <input
                                type="checkbox"
                                className="sr-only"
                                checked={pickupSelected}
                                disabled={items.length === 0}
                                onChange={(e) => onPickupChange(e.target.checked)}
                            />
                            <p className="text-xs text-white/85">
                                {profile.pickup_service.details}
                            </p>
                        </label>
                    </div>

                    {/* Panel Kanan: Ringkasan */}
                    <div
                        className="sticky top-18 border border-white/20 bg-paper text-ink shadow-[4px_4px_0_rgba(35,52,65,0.2)]"
                        aria-live="polite"
                        aria-label="Ringkasan estimasi biaya"
                    >
                        {/* Header ringkasan */}
                        <div className="border-b border-ink/15 bg-butter px-5 py-4">
                            <p className="text-xs font-bold uppercase tracking-wider text-ink/55">
                                Ringkasan estimasi
                            </p>
                            <h3 className="mt-1 font-display text-lg font-semibold leading-tight">
                                {items.length > 0 ? `${items.length} layanan` : 'Belum ada layanan'}
                            </h3>
                        </div>

                        {/* Rincian */}
                        <div className="px-5 py-4">
                            {estimate.items.length > 0 && (
                                <ul className="mb-4 grid gap-3 text-sm">
                                    {estimate.items.map((item) => (
                                        <li key={item.service.id} className="flex items-start justify-between gap-3">
                                            <div>
                                                <p className="font-semibold">{item.service.name}</p>
                                                <p className="mt-0.5 text-xs text-ink/60">
                                                    {item.quantity} {item.quantityConfig.unit} × {formatPrice(item.service.price)} / {item.service.unit}
                                                </p>
                                            </div>
                                            <strong className="shrink-0">{formatPrice(item.serviceTotal)}</strong>
                                        </li>
                                    ))}
                                </ul>
                            )}

                            <div className="grid gap-2.5 border-t border-ink/15 pt-4">
                                <div className="flex items-center justify-between gap-3 text-sm">
                                    <span className="text-ink/70">Biaya layanan</span>
                                    <strong>{formatPrice(estimate.serviceTotal)}</strong>
                                </div>

                                {pickupSelected && (
                                    <div className="flex items-center justify-between gap-3 text-sm">
                                        <span className="text-ink/70">Antar-Jemput, 2 perjalanan</span>
                                        <strong>+{formatPrice(estimate.pickupTotal)}</strong>
                                    </div>
                                )}
                            </div>

                            {/* Total */}
                            <div className="mt-4 border-t-2 border-ink/20 pt-4">
                                <div className="flex items-end justify-between gap-3">
                                    <span className="text-sm font-bold text-ink/70">Total estimasi</span>
                                    <strong
                                        className="font-display text-3xl font-semibold tabular-nums text-ink transition-all duration-200"
                                    >
                                        {formatPrice(estimate.total)}
                                    </strong>
                                </div>
                                {pickupSelected && (
                                    <p className="mt-1.5 text-xs text-ink/75">
                                        Ongkir adalah estimasi zona 3–5 km. Konfirmasi alamat dan jadwal rute via WhatsApp. Gratis 0–3 km untuk minimum 5 kg hanya pada rute gabungan terjadwal.
                                    </p>
                                )}
                            </div>

                            {/* CTA */}
                            {canOrder ? (
                                <a
                                    className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 border-2 border-ink bg-laundry-blue px-4 py-3 text-center text-sm font-bold text-ink no-underline shadow-[3px_3px_0_#233441] transition hover:bg-sky active:translate-x-0.5 active:translate-y-0.5 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-laundry-blue"
                                    href={orderUrl.toString()}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    Pesan via WhatsApp
                                </a>
                            ) : (
                                <p role="status" className="mt-5 text-center text-xs text-ink/65">
                                    {items.length === 0
                                        ? 'Tambahkan layanan untuk membuat pesanan.'
                                        : 'Periksa jumlah setiap layanan agar memenuhi batas minimal.'}
                                </p>
                            )}
                        </div>
                    </div>

                </div>
            </div>
        </FullScreenSection>
    );
}

export default CalculatorSection;
