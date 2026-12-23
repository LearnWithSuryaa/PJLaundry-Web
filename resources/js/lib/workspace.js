export const statusLabels = {
    pending: 'Menunggu konfirmasi',
    confirmed: 'Dikonfirmasi',
    processing: 'Sedang diproses',
    ready: 'Siap diambil',
    delivered: 'Selesai',
    cancelled: 'Dibatalkan',
};

export const paymentLabels = { cash: 'Tunai', transfer: 'Transfer', qris: 'QRIS' };

export function jakartaToday() {
    const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit',
    }).formatToParts(new Date());
    const value = (type) => parts.find((part) => part.type === type)?.value;
    return `${value('year')}-${value('month')}-${value('day')}`;
}

export function formatWorkspaceDate(value) {
    return value ? new Intl.DateTimeFormat('id-ID', {
        timeZone: 'Asia/Jakarta', dateStyle: 'medium', timeStyle: 'short',
    }).format(new Date(value)) : '—';
}

export function workspaceUrl(base, values) {
    const url = new URL(base, window.location.origin);
    Object.entries(values).forEach(([key, value]) => {
        if (value === '' || value == null) url.searchParams.delete(key);
        else url.searchParams.set(key, value);
    });
    return url.toString();
}

export function csrfToken() {
    return document.querySelector('meta[name="csrf-token"]')?.content ?? '';
}

export async function requestJson(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        headers: {
            Accept: 'application/json',
            ...(options.body ? { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': csrfToken() } : {}),
            ...options.headers,
        },
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
        const message = Object.values(data.errors ?? {}).flat()[0] ?? data.message ?? 'Permintaan gagal. Silakan coba lagi.';
        throw new Error(message);
    }
    return data;
}
