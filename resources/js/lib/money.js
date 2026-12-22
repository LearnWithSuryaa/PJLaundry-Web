const currency = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
});

export function formatPrice(value) {
    return currency.format(value).replaceAll('\u00a0', ' ');
}
