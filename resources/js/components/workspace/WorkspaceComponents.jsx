import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Printer, ReceiptText } from 'lucide-react';
import { formatPrice } from '../../lib/money.js';
import { csrfToken, formatWorkspaceDate, paymentLabels, requestJson, statusLabels } from '../../lib/workspace.js';

export function StatusBadge({ status }) {
    return <span className={`ws-badge ws-badge--${status}`}>{statusLabels[status] ?? status}</span>;
}

export function PaymentBadge({ paid }) {
    return <span className={`ws-badge ws-badge--${paid ? 'paid' : 'unpaid'}`}>{paid ? 'Lunas' : 'Belum dibayar'}</span>;
}

export function StatsCard({ label, value, detail, tone = 'blue' }) {
    return (
        <article className={`ws-stat ws-stat--${tone}`}>
            <span>{label}</span>
            <strong>{value}</strong>
            {detail && <small>{detail}</small>}
        </article>
    );
}

export function EmptyState({ title, children }) {
    return <div className="ws-empty"><strong>{title}</strong>{children && <p>{children}</p>}</div>;
}

export function WorkspaceDialog({ title, onClose, children }) {
    const ref = useRef(null);
    useEffect(() => {
        const dialog = ref.current;
        dialog?.showModal();
        return () => dialog?.close();
    }, []);
    return (
        <dialog ref={ref} className="ws-dialog" aria-label={title} onCancel={(event) => { event.preventDefault(); onClose(); }}>
            <div className="ws-dialog__header">
                <h2>{title}</h2>
                <button type="button" className="ws-icon-button" onClick={onClose} aria-label="Tutup dialog"><X size={20} /></button>
            </div>
            {children}
        </dialog>
    );
}

export function OrderDetail({ order, statuses, context, onPayment, onReceipt }) {
    return (
        <div className="ws-detail">
            <div className="ws-badges"><StatusBadge status={order.status} /><PaymentBadge paid={order.paid} /></div>
            <dl className="ws-detail-grid">
                <div><dt>Pelanggan</dt><dd>{order.customer ?? '—'}</dd></div>
                <div><dt>Kontak</dt><dd>{order.email ?? '—'}{order.phone ? ` · ${order.phone}` : ''}</dd></div>
                <div><dt>Outlet</dt><dd>{order.outlet ?? '—'}</dd></div>
                <div><dt>Masuk</dt><dd>{formatWorkspaceDate(order.createdAt)}</dd></div>
                <div><dt>Antar-jemput</dt><dd>{order.pickup ? 'Diminta' : 'Tidak'}</dd></div>
                {order.notes && <div><dt>Catatan</dt><dd>{order.notes}</dd></div>}
            </dl>
            <ul className="ws-items">
                {order.items.map((item, index) => (
                    <li key={index}><span>{item.name}<small>{item.quantity} {item.unit} × {formatPrice(item.price_per_unit)}</small></span><strong>{formatPrice(item.subtotal)}</strong></li>
                ))}
            </ul>
            <div className="ws-total"><span>Total pesanan</span><strong>{formatPrice(order.total)}</strong></div>
            <form method="POST" action={order.statusUrl} className="ws-status-form">
                <input type="hidden" name="_token" value={csrfToken()} />
                <input type="hidden" name="_method" value="PATCH" />
                {Object.entries(context).map(([key, value]) => <input key={key} type="hidden" name={key} value={value} />)}
                <label>Perbarui status
                    <select name="status" defaultValue={order.status}>
                        {Object.entries(statuses).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                    </select>
                </label>
                <button className="ws-button" type="submit">Simpan status</button>
            </form>
            <div className="ws-actions">
                {order.paid
                    ? <button className="ws-button ws-button--secondary" type="button" onClick={onReceipt}><ReceiptText size={17} /> Lihat nota</button>
                    : order.status !== 'cancelled' && <button className="ws-button" type="button" onClick={onPayment}>Catat pembayaran</button>}
            </div>
        </div>
    );
}

export function PaymentDialog({ order, onPaid, onClose }) {
    const [method, setMethod] = useState('cash');
    const [received, setReceived] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const amount = Number(received);
    const validCash = received !== '' && Number.isSafeInteger(amount) && amount >= order.total;

    async function submit(event) {
        event.preventDefault();
        if (busy || (method === 'cash' && !validCash)) return;
        setBusy(true);
        setError('');
        try {
            const result = await requestJson(order.paymentUrl, {
                method: 'POST',
                body: JSON.stringify({ method, ...(method === 'cash' ? { amount_received: amount } : {}) }),
            });
            onPaid(result.receipt);
        } catch (failure) {
            setError(failure.message);
        } finally {
            setBusy(false);
        }
    }

    return (
        <WorkspaceDialog title="Catat pembayaran" onClose={onClose}>
            <form className="ws-form" onSubmit={submit}>
                <p className="ws-muted">{order.number} · {order.customer}</p>
                <label>Metode pembayaran
                    <select value={method} onChange={(event) => setMethod(event.target.value)}>
                        {Object.entries(paymentLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                    </select>
                </label>
                <div className="ws-total"><span>Total pembayaran</span><strong>{formatPrice(order.total)}</strong></div>
                {method === 'cash' ? <>
                    <label>Uang diterima
                        <input type="number" min={order.total} step="1" value={received} onChange={(event) => setReceived(event.target.value)} required />
                    </label>
                    <div className="ws-total"><span>Kembalian</span><strong>{formatPrice(validCash ? amount - order.total : 0)}</strong></div>
                </> : <p className="ws-muted">Pastikan pembayaran {paymentLabels[method]} sudah diterima sebelum mencatat.</p>}
                {error && <p className="ws-error" role="alert">{error}</p>}
                <div className="ws-actions">
                    <button className="ws-button ws-button--secondary" type="button" onClick={onClose} disabled={busy}>Batal</button>
                    <button className="ws-button" type="submit" disabled={busy || (method === 'cash' && !validCash)}>{busy ? 'Menyimpan…' : 'Simpan pembayaran'}</button>
                </div>
            </form>
        </WorkspaceDialog>
    );
}

function ReceiptContent({ receipt, logoUrl }) {
    return (
        <article className="ws-receipt">
            <header><img src={logoUrl} alt="" width="44" height="44" /><div><h3>{receipt.business_name}</h3><p>Nota {receipt.receipt_number}</p></div></header>
            <dl className="ws-detail-grid">
                <div><dt>Pesanan</dt><dd>{receipt.order_number}</dd></div>
                <div><dt>Outlet</dt><dd>{receipt.outlet}</dd></div>
                <div><dt>Waktu</dt><dd>{formatWorkspaceDate(receipt.paid_at)}</dd></div>
                <div><dt>Metode</dt><dd>{paymentLabels[receipt.method]}</dd></div>
            </dl>
            <ul className="ws-items">
                {receipt.items.map((item, index) => <li key={index}><span>{item.name}<small>{item.quantity} {item.unit}</small></span><strong>{formatPrice(item.subtotal)}</strong></li>)}
                {receipt.additional_amount > 0 && <li><span>Biaya tambahan</span><strong>{formatPrice(receipt.additional_amount)}</strong></li>}
            </ul>
            <div className="ws-total"><span>Total</span><strong>{formatPrice(receipt.amount)}</strong></div>
            {receipt.method === 'cash' && <><p>Diterima {formatPrice(receipt.amount_received)}</p><p>Kembalian {formatPrice(receipt.change_amount)}</p></>}
        </article>
    );
}

export function ReceiptDialog({ receipt, logoUrl, onClose }) {
    return (
        <WorkspaceDialog title="Nota pembayaran" onClose={onClose}>
            <ReceiptContent receipt={receipt} logoUrl={logoUrl} />
            <div className="ws-actions"><button className="ws-button" type="button" onClick={() => window.print()}><Printer size={17} /> Cetak nota</button></div>
            {createPortal(<div id="workspace-print-receipt"><ReceiptContent receipt={receipt} logoUrl={logoUrl} /></div>, document.body)}
        </WorkspaceDialog>
    );
}
