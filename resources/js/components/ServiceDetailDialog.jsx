import { useEffect, useRef } from 'react';
import { BedDouble, Footprints, Layers, Shirt, Truck, WashingMachine, X } from 'lucide-react';
import { formatPrice } from '../lib/money.js';

const serviceIcons = {
    regular: WashingMachine,
    express: WashingMachine,
    premium: WashingMachine,
    pickup: Truck,
    shirt: Shirt,
    dress: Shirt,
    blazer: Shirt,
    bedding: BedDouble,
    'small-carpet': Layers,
    'large-carpet': Layers,
    'regular-shoes': Footprints,
    'premium-shoes': Footprints,
};

function ServiceDetailDialog({ service, category, profile, selected, pickupSelected, hasSelectedServices, onClose, onSelectService, onTogglePickup }) {
    const dialogRef = useRef(null);

    useEffect(() => {
        const dialog = dialogRef.current;

        if (!dialog) {
            return;
        }

        if (service && !dialog.open) {
            dialog.showModal();
        } else if (!service && dialog.open) {
            dialog.close();
        }
    }, [service]);

    const ServiceIcon = service ? serviceIcons[service.id] ?? Shirt : Shirt;
    const features = service?.features ?? [];

    return (
        <dialog
            ref={dialogRef}
            className="service-detail-dialog"
            aria-labelledby="service-detail-title"
            aria-modal="true"
            onCancel={(event) => {
                event.preventDefault();
                onClose();
            }}
            onClose={onClose}
            onClick={(event) => {
                if (event.target === event.currentTarget) {
                    onClose();
                }
            }}
        >
            {service && (
                <div className="p-5 sm:p-8">
                    <div className="flex items-start justify-between gap-5">
                        <div className="flex items-start gap-4">
                            <span className="grid h-14 w-14 shrink-0 place-items-center border border-ink/20 bg-sky" aria-hidden="true">
                                <ServiceIcon size={28} strokeWidth={1.8} />
                            </span>
                            <div>
                                <p className="mb-1 text-xs font-bold uppercase text-[#315c70]">{category}</p>
                                <h2 id="service-detail-title" className="font-display text-2xl font-semibold sm:text-3xl">{service.name}</h2>
                            </div>
                        </div>
                        <button className="grid h-10 w-10 shrink-0 place-items-center border border-ink/30 hover:bg-sky focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-laundry-blue" type="button" onClick={onClose} aria-label="Tutup detail layanan">
                            <X size={20} aria-hidden="true" />
                        </button>
                    </div>

                    <div className="mt-6 grid gap-3 border-y border-ink/20 py-4 sm:grid-cols-2">
                        <div>
                            <p className="text-xs font-bold uppercase text-ink/60">Harga</p>
                            <p className="mt-1 font-display text-xl font-semibold">{formatPrice(service.price)} / {service.unit}</p>
                        </div>
                        <div>
                            <p className="text-xs font-bold uppercase text-ink/60">Estimasi selesai</p>
                            <p className="mt-1 font-display text-xl font-semibold">{service.estimate}</p>
                        </div>
                    </div>

                    <p className="mt-5 leading-relaxed text-ink/80">{service.details}</p>

                    {features.length > 0 && (
                        <div className="mt-6">
                            <h3 className="font-bold">Rincian layanan</h3>
                            <ul className="mt-3 grid gap-2">
                                {features.map((feature) => <li key={feature} className="border-l-2 border-laundry-blue pl-3 text-sm leading-relaxed text-ink/80">{feature}</li>)}
                            </ul>
                        </div>
                    )}

                    <div className="mt-7 flex flex-wrap justify-end gap-3 border-t border-ink/20 pt-5">
                        {service.id === 'pickup' ? (
                            <button className="min-h-11 border-2 border-ink bg-laundry-blue px-4 py-2 font-bold hover:bg-sky focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-laundry-blue disabled:cursor-not-allowed disabled:opacity-60" type="button" aria-pressed={pickupSelected} disabled={!hasSelectedServices} onClick={() => { onTogglePickup(); onClose(); }}>
                                {!hasSelectedServices ? 'Pilih layanan dulu' : pickupSelected ? 'Hapus Antar-Jemput' : 'Tambahkan Antar-Jemput'}
                            </button>
                        ) : service.calculatable ? (
                            <button className="min-h-11 border-2 border-ink bg-laundry-blue px-4 py-2 font-bold hover:bg-sky focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-laundry-blue" type="button" aria-pressed={selected} onClick={() => { onSelectService(service); onClose(); }}>
                                {selected ? 'Hapus dari pesanan' : 'Tambahkan ke pesanan'}
                            </button>
                        ) : (
                            <a className="inline-flex min-h-11 items-center border-2 border-ink bg-peach px-4 py-2 font-bold no-underline hover:bg-[#f7ddb3] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-laundry-blue" href={profile.whatsapp_url} target="_blank" rel="noopener noreferrer">
                                Tanya via WhatsApp
                            </a>
                        )}
                    </div>
                </div>
            )}
        </dialog>
    );
}

export default ServiceDetailDialog;
