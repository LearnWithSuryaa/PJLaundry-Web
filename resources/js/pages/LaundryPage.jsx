import { useEffect, useState } from 'react';
import { calculateLaundryTotal } from '../lib/calculator.js';
import CalculatorSection from '../components/CalculatorSection.jsx';
import CareRulesSection from '../components/CareRulesSection.jsx';
import ContactFooter from '../components/ContactFooter.jsx';
import FaqSection from '../components/FaqSection.jsx';
import HeroSection from '../components/HeroSection.jsx';
import ProcessSection from '../components/ProcessSection.jsx';
import ServiceCatalogSection from '../components/ServiceCatalogSection.jsx';
import SiteHeader from '../components/SiteHeader.jsx';
import { formatPrice } from '../lib/money.js';

function quantitySettings(service) {
    if (service.quantity_type === 'weight') {
        return { label: 'Berat cucian', unit: 'kg', min: 0.1, step: 0.1 };
    }

    if (service.quantity_type === 'area') {
        return { label: 'Luas karpet', unit: 'm²', min: 1, step: 0.1 };
    }

    if (service.quantity_type === 'pair') {
        return { label: 'Jumlah pasang', unit: 'pasang', min: 1, step: 1 };
    }

    return { label: 'Jumlah potong', unit: 'pcs', min: 1, step: 1 };
}

function LaundryPage({ profile }) {
    const allServices = profile.services.flatMap((group) => group.services);
    const calculatorServices = allServices.filter((service) => service.calculatable);
    const [order, setOrder] = useState({ items: [], pickupSelected: false });
    const orderItems = order.items.flatMap((item) => {
        const service = calculatorServices.find((candidate) => candidate.id === item.serviceId);

        return service
            ? [{ ...item, service, quantityConfig: quantitySettings(service) }]
            : [];
    });
    const selectedServiceIds = orderItems.map((item) => item.serviceId);
    const estimate = calculateLaundryTotal({
        items: orderItems,
        pickupSelected: order.pickupSelected,
        pickupService: profile.pickup_service,
    });
    const canOrder = estimate.items.length > 0 && estimate.items.every((item) => {
        const quantity = Number(item.quantity);

        return Number.isFinite(quantity) && quantity >= item.quantityConfig.min;
    });
    const orderUrl = new URL(profile.whatsapp_url);
    const orderLines = estimate.items.map((item) => {
        return `- ${item.service.name}: ${item.quantity} ${item.quantityConfig.unit} (${formatPrice(item.serviceTotal)})`;
    });

    orderUrl.searchParams.set(
        'text',
        [
            'Halo PJ Laundry, saya ingin memesan:',
            ...orderLines,
            ...(order.pickupSelected ? [
                '',
                'Saya memilih layanan antar-jemput. Mohon bantu cek radius dan jadwal rute.',
                'Alamat penjemputan dan patokan terdekat:',
                'Pin lokasi Google Maps:',
                'Alamat pengantaran (jika berbeda):',
                'Hari dan waktu penjemputan yang diinginkan:',
                'Bersedia mengikuti jadwal rute gabungan? (Ya/Tidak):',
                '',
                `Estimasi ongkir zona 3-5 km: ${formatPrice(estimate.pickupTotal)} untuk penjemputan dan pengantaran.`,
                'Gratis antar-jemput hanya untuk radius 0-3 km, minimum 5 kg, dan jika tersedia rute gabungan terjadwal.',
                'Mohon konfirmasi radius, ketersediaan rute, dan biaya akhir sebelum pesanan diproses.',
                `Estimasi total sementara (termasuk ongkir zona 3-5 km): ${formatPrice(estimate.total)}.`,
            ] : []),
            ...(!order.pickupSelected ? [`Estimasi total: ${formatPrice(estimate.total)}.`] : []),
        ].join('\n'),
    );

    function toggleService(service, { scrollToCalculator = false } = {}) {
        setOrder((currentOrder) => {
            const isSelected = currentOrder.items.some((item) => item.serviceId === service.id);
            const items = isSelected
                ? currentOrder.items.filter((item) => item.serviceId !== service.id)
                : [...currentOrder.items, { serviceId: service.id, quantity: '1' }];

            return {
                items,
                pickupSelected: items.length === 0 ? false : currentOrder.pickupSelected,
            };
        });
        if (scrollToCalculator) {
            document.getElementById('kalkulator')?.scrollIntoView({ behavior: 'smooth' });
        }
    }

    function togglePickup() {
        if (order.items.length === 0) {
            return;
        }

        setOrder((currentOrder) => ({
            ...currentOrder,
            pickupSelected: !currentOrder.pickupSelected,
        }));
        document.getElementById('kalkulator')?.scrollIntoView({ behavior: 'smooth' });
    }

    function updateQuantity(serviceId, quantity) {
        setOrder((currentOrder) => ({
            ...currentOrder,
            items: currentOrder.items.map((item) => (
                item.serviceId === serviceId ? { ...item, quantity } : item
            )),
        }));
    }

    function removeService(serviceId) {
        setOrder((currentOrder) => {
            const items = currentOrder.items.filter((item) => item.serviceId !== serviceId);

            return {
                items,
                pickupSelected: items.length === 0 ? false : currentOrder.pickupSelected,
            };
        });
    }

    useEffect(() => {
        const portal = document.getElementById('outlet-server-portal');
        const mountPoint = document.getElementById('outlet-mount-point');

        if (portal && mountPoint && !mountPoint.contains(portal)) {
            mountPoint.appendChild(portal);
        }
    }, []);

    return (
        <div className="min-h-screen bg-butter text-ink selection:bg-laundry-blue/50">
            <SiteHeader profile={profile} />
            <main id="konten">
                <HeroSection profile={profile} />
                <ServiceCatalogSection
                    profile={profile}
                    selectedServiceIds={selectedServiceIds}
                    hasSelectedServices={orderItems.length > 0}
                    pickupSelected={order.pickupSelected}
                    onSelectService={(service) => toggleService(service, { scrollToCalculator: true })}
                    onTogglePickup={togglePickup}
                />
                <CalculatorSection
                    profile={profile}
                    items={orderItems}
                    selectedServiceIds={selectedServiceIds}
                    pickupSelected={order.pickupSelected}
                    estimate={estimate}
                    orderUrl={orderUrl}
                    canOrder={canOrder}
                    onServiceChange={(serviceId) => {
                        const service = calculatorServices.find((candidate) => candidate.id === serviceId);

                        if (service) {
                            toggleService(service);
                        }
                    }}
                    onQuantityChange={updateQuantity}
                    onRemoveService={removeService}
                    onPickupChange={(pickupSelected) => {
                        setOrder((currentOrder) => ({
                            ...currentOrder,
                            pickupSelected: currentOrder.items.length > 0 && pickupSelected,
                        }));
                    }}
                />
                <CareRulesSection careFlags={profile.care_flags} customerGuidelines={profile.customer_guidelines} />
                <ProcessSection steps={profile.process} />
                <FaqSection questions={profile.faq} />
                <div id="outlet-mount-point" />
            </main>
            <ContactFooter profile={profile} />
        </div>
    );
}

export default LaundryPage;
