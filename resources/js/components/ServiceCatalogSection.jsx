import { lazy, Suspense, useRef, useState } from 'react';
import { formatPrice } from '../lib/money.js';
import FullScreenSection from './FullScreenSection.jsx';

const ServiceDetailDialog = lazy(() => import('./ServiceDetailDialog.jsx'));

function ServiceCard({ service, selected, pickupSelected, hasSelectedServices, onSelect, onTogglePickup, onShowDetails, whatsappUrl }) {
    const inquiryUrl = new URL(whatsappUrl);
    inquiryUrl.searchParams.set('text', `Halo PJ Laundry, saya ingin bertanya tentang ${service.name}.`);

    return (
        <article className={`flex h-full flex-col border p-10 transition duration-150 hover:-translate-y-1 hover:shadow-[5px_6px_0_0_#233441] ${selected ? 'border-ink bg-sky shadow-[4px_4px_0_0_#233441]' : 'border-ink/25 bg-paper'}`}>
            <div className="mb-4 flex items-start justify-between gap-3">
                <h4 className="font-display text-xl leading-tight">
                    {service.url ? <a href={service.url}>{service.name}</a> : service.name}
                </h4>
                <span className="shrink-0 text-xs font-bold text-ink/65">{service.estimate}</span>
            </div>
            <p className="mb-4 text-sm leading-relaxed text-ink/75">{service.details}</p>
            <p className="mb-5 font-bold">{formatPrice(service.price)} <span className="text-xs font-medium text-ink/65">/ {service.unit}</span></p>
            <div className="mt-auto flex flex-wrap gap-2 border-t border-ink/20 pt-4">
                {service.id === 'pickup' ? (
                    <button className="min-h-10 rounded-md border-2 border-ink bg-peach px-3 py-2 text-sm font-bold shadow-[0_4px_0_rgba(35,52,65,0.18)] transition-all duration-200 hover:-translate-y-px hover:bg-[#f7ddb3] hover:shadow-[0_7px_0_rgba(35,52,65,0.16)] active:translate-y-0 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-laundry-blue disabled:cursor-not-allowed disabled:opacity-60" type="button" aria-pressed={pickupSelected} disabled={!hasSelectedServices} onClick={onTogglePickup}>
                        {!hasSelectedServices ? 'Pilih layanan dulu' : pickupSelected ? 'Dipilih' : 'Tambahkan'}
                    </button>
                ) : service.calculatable ? (
                    <button className="min-h-10 rounded-md border-2 border-ink bg-laundry-blue px-3 py-2 text-sm font-bold shadow-[0_4px_0_rgba(35,52,65,0.18)] transition-all duration-200 hover:-translate-y-px hover:bg-sky hover:shadow-[0_7px_0_rgba(35,52,65,0.16)] active:translate-y-0 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-laundry-blue" type="button" aria-pressed={selected} onClick={onSelect}>
                        {selected ? 'Hapus dari pesanan' : 'Tambahkan ke pesanan'}
                    </button>
                ) : (
                    <a className="inline-flex min-h-10 items-center rounded-md border-2 border-ink bg-peach px-3 py-2 text-sm font-bold no-underline shadow-[0_4px_0_rgba(35,52,65,0.18)] transition-all duration-200 hover:-translate-y-px hover:bg-[#f7ddb3] hover:shadow-[0_7px_0_rgba(35,52,65,0.16)] active:translate-y-0 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-laundry-blue" href={inquiryUrl.toString()} target="_blank" rel="noopener noreferrer">
                        Tanya layanan
                    </a>
                )}
                <button className="min-h-10 rounded-md border border-ink/40 bg-white/70 px-3 py-2 text-sm font-bold transition-all duration-200 hover:-translate-y-px hover:bg-butter focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-laundry-blue" type="button" onClick={onShowDetails}>
                    Detail
                </button>
            </div>
        </article>
    );
}

function ServiceCatalogSection({ profile, selectedServiceIds, hasSelectedServices, pickupSelected, onSelectService, onTogglePickup }) {
    const [activeCategoryIndex, setActiveCategoryIndex] = useState(0);
    const [detail, setDetail] = useState(null);
    const tabRefs = useRef([]);
    const activeGroup = profile.services[activeCategoryIndex] ?? profile.services[0];
    const pickupCard = { ...profile.pickup_service, calculatable: false };

    function handleTabKeyDown(event, currentIndex) {
        let nextIndex = currentIndex;

        if (event.key === 'ArrowRight') {
            nextIndex = (currentIndex + 1) % profile.services.length;
        } else if (event.key === 'ArrowLeft') {
            nextIndex = (currentIndex - 1 + profile.services.length) % profile.services.length;
        } else if (event.key === 'Home') {
            nextIndex = 0;
        } else if (event.key === 'End') {
            nextIndex = profile.services.length - 1;
        } else {
            return;
        }

        event.preventDefault();
        setActiveCategoryIndex(nextIndex);
        tabRefs.current[nextIndex]?.focus();
    }

    function showDetails(service, category) {
        setDetail({ service, category });
    }

    return (
        <FullScreenSection id="layanan" className="border-t border-ink/15 bg-paper py-12 sm:py-16">
            <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-10">
                <div className="mb-8 max-w-2xl sm:mb-9">
                    <p className="section-kicker text-[#315c70]">Pilih sesuai kebutuhan</p>
                    <h2 className="section-title">Layanan dan harga</h2>
                    <p className="section-description">Bandingkan harga dan waktu pengerjaan, lalu buka detail layanan untuk melihat fitur lengkapnya.</p>
                </div>
                <div className="mb-6 flex flex-wrap gap-2" role="tablist" aria-label="Kategori layanan">
                    {profile.services.map((group, index) => (
                        <button
                            key={group.category}
                            ref={(element) => { tabRefs.current[index] = element; }}
                            id={`service-tab-${index}`}
                            type="button"
                            role="tab"
                            aria-selected={activeCategoryIndex === index}
                            aria-controls="service-panel"
                            tabIndex={activeCategoryIndex === index ? 0 : -1}
                            onClick={() => setActiveCategoryIndex(index)}
                            onKeyDown={(event) => handleTabKeyDown(event, index)}
                            className={`min-h-11 rounded-full border-2 px-4 py-2 text-sm font-bold transition-all duration-200 hover:-translate-y-px focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-laundry-blue ${activeCategoryIndex === index ? 'border-ink bg-ink text-white shadow-[0_6px_0_rgba(35,52,65,0.18)]' : 'border-ink/25 bg-butter text-ink hover:bg-sky hover:shadow-[0_6px_0_rgba(35,52,65,0.13)]'}`}
                        >
                            {group.category.replace('Layanan ', '')}
                        </button>
                    ))}
                </div>
                <div id="service-panel" role="tabpanel" aria-labelledby={`service-tab-${activeCategoryIndex}`} tabIndex={0} className="focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-laundry-blue">
                    <div className="mb-4 flex items-baseline justify-between gap-4">
                        <h3 className="font-display text-2xl font-semibold">{activeGroup.category}</h3>
                        <span className="text-xs font-bold text-ink/60">{activeGroup.services.length + (activeCategoryIndex === 0 ? 1 : 0)} layanan</span>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                        {activeGroup.services.map((service) => (
                            <ServiceCard
                                key={service.id}
                                service={service}
                                selected={selectedServiceIds.includes(service.id)}
                                hasSelectedServices={hasSelectedServices}
                                onSelect={() => onSelectService(service)}
                                onShowDetails={() => showDetails(service, activeGroup.category)}
                                whatsappUrl={profile.whatsapp_url}
                            />
                        ))}
                        {activeCategoryIndex === 0 && (
                            <ServiceCard
                                service={pickupCard}
                                selected={pickupSelected}
                                pickupSelected={pickupSelected}
                                hasSelectedServices={hasSelectedServices}
                                onTogglePickup={onTogglePickup}
                                onShowDetails={() => showDetails(pickupCard, 'Layanan tambahan')}
                                whatsappUrl={profile.whatsapp_url}
                            />
                        )}
                    </div>
                </div>

            </div>
            {detail && (
                <Suspense fallback={<p className="fixed bottom-4 right-4 z-50 bg-paper p-3 text-ink" role="status">Memuat detail layanan...</p>}>
                    <ServiceDetailDialog
                        service={detail.service}
                        category={detail.category}
                        profile={profile}
                        selected={selectedServiceIds.includes(detail.service.id)}
                        pickupSelected={pickupSelected}
                        hasSelectedServices={hasSelectedServices}
                        onClose={() => setDetail(null)}
                        onSelectService={(service) => { onSelectService(service); setDetail(null); }}
                        onTogglePickup={() => { onTogglePickup(); setDetail(null); }}
                    />
                </Suspense>
            )}
        </FullScreenSection>
    );
}

export default ServiceCatalogSection;
