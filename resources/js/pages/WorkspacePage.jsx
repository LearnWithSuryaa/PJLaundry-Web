import { useEffect, useState } from 'react';
import { BarChart3, ClipboardList, LayoutDashboard, Layers, LogOut, MapPin, Menu, Store, Users, X } from 'lucide-react';
import { formatPrice } from '../lib/money.js';
import { csrfToken, formatWorkspaceDate, jakartaToday, paymentLabels, requestJson, workspaceUrl } from '../lib/workspace.js';
import {
    EmptyState, OrderDetail, PaymentBadge, PaymentDialog, ReceiptDialog, StatsCard, StatusBadge, WorkspaceDialog,
} from '../components/workspace/WorkspaceComponents.jsx';

const adminNavigation = [
    ['dashboard', 'Ringkasan', LayoutDashboard], ['orders', 'Pesanan', ClipboardList],
    ['services', 'Layanan', Layers], ['outlets', 'Outlet', MapPin],
    ['staff', 'Staf', Users], ['reports', 'Laporan', BarChart3],
];
const cashierNavigation = adminNavigation.filter(([key]) => ['dashboard', 'orders', 'reports'].includes(key));

function Sidebar({ data }) {
    const [menuOpen, setMenuOpen] = useState(false);
    const cashier = data.workspace === 'cashier';
    const link = (tab) => workspaceUrl(data.urls.workspace, { workspace: data.workspace, tab, outlet: data.outlet });
    return (
        <aside className="ws-sidebar">
            <div className="ws-sidebar__head">
                <a className="ws-brand" href={link('dashboard')}>
                    <img src={data.logoUrl} alt="" width="42" height="42" />
                    <span><strong>PJ Laundry</strong><small>{cashier ? 'Operasional outlet' : 'Panel admin'}</small></span>
                </a>
                <button
                    type="button"
                    className="ws-sidebar__toggle"
                    aria-expanded={menuOpen}
                    aria-controls="ws-sidebar-menu"
                    onClick={() => setMenuOpen((open) => !open)}
                >
                    {menuOpen ? <X size={19} aria-hidden="true" /> : <Menu size={19} aria-hidden="true" />}
                    <span>{menuOpen ? 'Tutup' : 'Menu'}</span>
                </button>
            </div>
            <div id="ws-sidebar-menu" className={`ws-sidebar__menu${menuOpen ? ' is-open' : ''}`}>
                <nav className="ws-nav" aria-label="Navigasi dashboard">
                    {(cashier ? cashierNavigation : adminNavigation).map(([key, label, Icon]) => (
                        <a key={key} href={link(key)} className={data.tab === key ? 'is-active' : ''} aria-current={data.tab === key ? 'page' : undefined}>
                            <Icon size={19} aria-hidden="true" /> {label}
                        </a>
                    ))}
                </nav>
                <div className="ws-sidebar__bottom">
                    <a href={workspaceUrl(data.urls.workspace, { workspace: cashier ? 'admin' : 'cashier', tab: 'dashboard' })}>
                        <Store size={17} /> {cashier ? 'Kembali ke admin' : 'Operasional outlet'}
                    </a>
                    <a href={data.urls.home}>Lihat situs</a>
                    <form method="POST" action={data.urls.logout}>
                        <input type="hidden" name="_token" value={csrfToken()} />
                        <button type="submit"><LogOut size={17} /> Keluar</button>
                    </form>
                </div>
            </div>
        </aside>
    );
}

function OutletSelect({ data, value, defaultValue, onChange, allowAll = true, name }) {
    return (
        <select name={name} value={value} defaultValue={defaultValue} onChange={onChange}>
            {allowAll && <option value="">Semua outlet</option>}
            {data.outlets.filter((outlet) => data.workspace !== 'cashier' || outlet.is_active).map((outlet) => (
                <option key={outlet.id} value={outlet.name}>{outlet.name}{outlet.is_active ? '' : ' (tutup)'}</option>
            ))}
        </select>
    );
}

function OutletSwitcher({ data }) {
    return (
        <form className="ws-outlet-switch" method="GET" action={data.urls.workspace}>
            <input type="hidden" name="workspace" value={data.workspace} />
            <input type="hidden" name="tab" value={data.tab} />
            <label>Outlet
                <OutletSelect data={data} name="outlet" value={data.outlet} allowAll={data.workspace !== 'cashier'} onChange={(event) => event.target.form.requestSubmit()} />
            </label>
        </form>
    );
}

function useSummary(data, date, outlet, revision) {
    const [state, setState] = useState({ loading: true, result: null, error: '' });
    useEffect(() => {
        let active = true;
        setState({ loading: true, result: null, error: '' });
        const url = workspaceUrl(data.urls.summary, { date, outlet });
        requestJson(url).then((result) => {
            if (active) setState({ loading: false, result, error: '' });
        }).catch((error) => {
            if (active) setState({ loading: false, result: null, error: error.message });
        });
        return () => { active = false; };
    }, [data.urls.summary, date, outlet, revision]);
    return state;
}

function SummaryCards({ data, revision }) {
    const summary = useSummary(data, jakartaToday(), data.outlet, revision);
    return (
        <section className="ws-stats" aria-label="Ringkasan operasional">
            {data.workspace === 'admin' && <StatsCard label="Total pesanan" value={data.totalOrders} />}
            {data.workspace === 'admin' && <StatsCard label="Pesanan aktif" value={['pending', 'confirmed', 'processing', 'ready'].reduce((total, key) => total + Number(data.statusCounts[key] ?? 0), 0)} tone="peach" />}
            {data.workspace === 'admin' && <StatsCard label="Pesanan selesai" value={data.statusCounts.delivered ?? 0} tone="green" />}
            <StatsCard label="Menunggu konfirmasi" value={data.statusCounts.pending ?? 0} tone="peach" />
            <StatsCard label="Sedang diproses" value={data.statusCounts.processing ?? 0} />
            <StatsCard label="Siap diambil" value={data.statusCounts.ready ?? 0} tone="green" />
            <StatsCard label="Belum dibayar" value={data.unpaidCount} tone="yellow" />
            <StatsCard label="Transaksi hari ini" value={summary.loading ? '…' : summary.result?.transaction_count ?? '—'} />
            <StatsCard label="Pendapatan hari ini" value={summary.loading ? '…' : summary.result ? formatPrice(summary.result.total) : '—'} tone="green" />
            {summary.error && <p className="ws-error" role="alert">{summary.error}</p>}
        </section>
    );
}

function OrderFilters({ data }) {
    return (
        <form className="ws-filters" method="GET" action={data.urls.workspace}>
            <input type="hidden" name="workspace" value={data.workspace} />
            <input type="hidden" name="tab" value="orders" />
            <label>Cari pesanan<input name="q" type="search" defaultValue={data.search} placeholder="Nomor, nama, atau email" /></label>
            <label>Status<select name="filter" defaultValue={data.filter}>
                <option value="">Semua status</option>
                {Object.entries(data.statuses).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </select></label>
            <label>Pembayaran<select name="payment" defaultValue={data.paymentFilter}>
                <option value="">Semua</option><option value="paid">Lunas</option><option value="unpaid">Belum dibayar</option>
            </select></label>
            <label>Outlet<OutletSelect data={data} name="outlet" defaultValue={data.outlet} allowAll={data.workspace !== 'cashier'} /></label>
            <button className="ws-button" type="submit">Terapkan</button>
            <a className="ws-text-link" href={workspaceUrl(data.urls.workspace, { workspace: data.workspace, tab: 'orders', outlet: data.workspace === 'cashier' ? data.outlet : '' })}>Reset</a>
        </form>
    );
}

function OrdersList({ orders, onOpen, pagination, compact = false }) {
    if (!orders.length) return <EmptyState title="Belum ada pesanan">Pesanan yang sesuai akan muncul di sini.</EmptyState>;
    return (
        <>
            <div className="ws-order-table">
                <div className="ws-order-table__head" aria-hidden="true"><span>Pesanan</span><span>Pelanggan</span><span>Outlet</span><span>Total</span><span>Status</span><span>Pembayaran</span><span /></div>
                {(compact ? orders.slice(0, 5) : orders).map((order) => (
                    <article className="ws-order-row" key={order.id}>
                        <div><strong>{order.number}</strong><small>{formatWorkspaceDate(order.createdAt)}</small></div>
                        <div><span className="ws-mobile-label">Pelanggan</span>{order.customer ?? '—'}</div>
                        <div><span className="ws-mobile-label">Outlet</span>{order.outlet ?? '—'}</div>
                        <div><span className="ws-mobile-label">Total</span><strong>{formatPrice(order.total)}</strong></div>
                        <div><StatusBadge status={order.status} /></div>
                        <div><PaymentBadge paid={order.paid} /></div>
                        <button className="ws-button ws-button--secondary" type="button" onClick={() => onOpen(order)}>Detail</button>
                    </article>
                ))}
            </div>
            {!compact && pagination.lastPage > 1 && <nav className="ws-pagination" aria-label="Halaman pesanan">
                {pagination.previous && <a href={pagination.previous}>Sebelumnya</a>}
                <span>Halaman {pagination.page} dari {pagination.lastPage}</span>
                {pagination.next && <a href={pagination.next}>Berikutnya</a>}
            </nav>}
        </>
    );
}

function ReportsPage({ data, revision }) {
    const [date, setDate] = useState(jakartaToday);
    const [outlet, setOutlet] = useState(data.outlet);
    const summary = useSummary(data, date, outlet, revision);
    return (
        <section className="ws-panel">
            <div className="ws-section-heading"><div><span className="ws-eyebrow">TRANSAKSI</span><h2>Laporan harian</h2></div></div>
            <div className="ws-filters">
                <label>Tanggal<input type="date" value={date} onChange={(event) => { if (event.target.value) setDate(event.target.value); }} required /></label>
                {data.workspace !== 'cashier' && <label>Outlet<OutletSelect data={data} value={outlet} onChange={(event) => setOutlet(event.target.value)} /></label>}
            </div>
            {summary.loading ? <p role="status">Memuat laporan…</p> : summary.error ? <p className="ws-error" role="alert">{summary.error}</p> : <>
                <div className="ws-stats ws-stats--report">
                    <StatsCard label="Jumlah transaksi" value={summary.result.transaction_count} />
                    <StatsCard label="Pendapatan" value={formatPrice(summary.result.total)} tone="green" />
                </div>
                <div className="ws-report-table"><table><thead><tr><th>Metode</th><th>Transaksi</th><th>Pendapatan</th></tr></thead>
                    <tbody>{Object.entries(paymentLabels).map(([key, label]) => <tr key={key}>
                        <th scope="row">{label}</th><td>{summary.result.methods[key].transaction_count}</td><td>{formatPrice(summary.result.methods[key].total)}</td>
                    </tr>)}</tbody>
                </table></div>
                {data.workspace === 'admin' && !outlet && <OutletRevenue data={data} date={date} revision={revision} />}
            </>}
        </section>
    );
}

function OutletRevenue({ data, date, revision }) {
    const [state, setState] = useState({ rows: [], loading: true, error: '' });
    useEffect(() => {
        let active = true;
        setState({ rows: [], loading: true, error: '' });
        Promise.all(data.outlets.map(async (outlet) => {
            const result = await requestJson(workspaceUrl(data.urls.summary, { date, outlet: outlet.name }));
            return { name: outlet.name, count: result.transaction_count, total: result.total };
        })).then((rows) => {
            if (active) setState({ rows, loading: false, error: '' });
        }).catch((error) => {
            if (active) setState({ rows: [], loading: false, error: error.message });
        });
        return () => { active = false; };
    }, [data.outlets, data.urls.summary, date, revision]);
    return <section className="ws-revenue">
        <h3>Pendapatan per outlet</h3>
        {state.loading ? <p role="status">Memuat pendapatan outlet…</p> : state.error ? <p className="ws-error" role="alert">{state.error}</p> :
            <div className="ws-report-table"><table><thead><tr><th>Outlet</th><th>Transaksi</th><th>Pendapatan</th></tr></thead>
                <tbody>{state.rows.map((row) => <tr key={row.name}><th scope="row">{row.name}</th><td>{row.count}</td><td>{formatPrice(row.total)}</td></tr>)}</tbody>
            </table></div>}
    </section>;
}

function ServiceDialog({ service, data, restore, onClose }) {
    const fields = restore ? data.oldService : service;
    return (
        <WorkspaceDialog title={service ? 'Edit layanan' : 'Tambah layanan'} onClose={onClose}>
            <form className="ws-form" method="POST" action={service?.updateUrl ?? data.urls.serviceStore}>
                <input type="hidden" name="_token" value={csrfToken()} />
                <input type="hidden" name="workspace_return" value="services" />
                {service && <input type="hidden" name="service_id" value={service.id} />}
                {service && <input type="hidden" name="_method" value="PUT" />}
                {restore && data.errors.length > 0 && <p className="ws-error" role="alert">{data.errors[0]}</p>}
                <label>Nama layanan<input name="name" defaultValue={fields?.name ?? ''} maxLength="120" required /></label>
                <label>Kategori<input name="category" defaultValue={fields?.category ?? ''} maxLength="80" required /></label>
                <label>Deskripsi<textarea name="description" defaultValue={fields?.description ?? ''} maxLength="1000" required /></label>
                <div className="ws-form-row">
                    <label>Harga<input type="number" name="price" min="0" step="1" defaultValue={fields?.price ?? ''} required /></label>
                    <label>Satuan<input name="unit" defaultValue={fields?.unit ?? 'kg'} maxLength="20" required /></label>
                </div>
                <div className="ws-form-row">
                    <label>Jenis kuantitas<select name="quantity_type" defaultValue={fields?.quantity_type ?? 'weight'}>
                        {Object.entries({ weight: 'Berat', piece: 'Potong', pair: 'Pasang', area: 'Luas' }).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                        {service && !['weight', 'piece', 'pair', 'area'].includes(service.quantity_type) && <option value={service.quantity_type}>{service.quantity_type}</option>}
                    </select></label>
                    <label>Estimasi<input name="estimate" defaultValue={fields?.estimate ?? ''} maxLength="50" required /></label>
                </div>
                <label className="ws-check"><input type="checkbox" name="calculatable" value="1" defaultChecked={fields?.calculatable ?? true} /> Tersedia di kalkulator</label>
                <label className="ws-check"><input type="checkbox" name="is_active" value="1" defaultChecked={fields?.is_active ?? true} /> Layanan aktif</label>
                <button className="ws-button" type="submit">Simpan layanan</button>
            </form>
        </WorkspaceDialog>
    );
}

function ServicesPage({ data, onEdit }) {
    return <section className="ws-panel">
        <div className="ws-section-heading"><h2>Daftar layanan</h2><button className="ws-button" onClick={() => onEdit(null)}>Tambah layanan</button></div>
        {!data.services.length ? <EmptyState title="Belum ada layanan" /> : <div className="ws-service-list">
            {data.services.map((service) => <article key={service.id}>
                <div><strong>{service.name}</strong><small>{service.category} · {service.estimate}</small><p>{service.description}</p></div>
                <div><strong>{formatPrice(service.price)} / {service.unit}</strong><small>{service.is_active ? 'Aktif' : 'Nonaktif'}</small></div>
                <div className="ws-actions">
                    <button className="ws-button ws-button--secondary" onClick={() => onEdit(service)}>Edit</button>
                    <form method="POST" action={service.deleteUrl} onSubmit={(event) => { if (!window.confirm('Hapus layanan ini?')) event.preventDefault(); }}>
                        <input type="hidden" name="_token" value={csrfToken()} /><input type="hidden" name="_method" value="DELETE" />
                        <input type="hidden" name="workspace_return" value="services" />
                        <button className="ws-button ws-button--danger" type="submit">Hapus</button>
                    </form>
                </div>
            </article>)}
        </div>}
    </section>;
}

function OutletsPage({ data }) {
    return <section className="ws-panel"><h2>Informasi outlet</h2><p className="ws-muted">Data outlet berasal dari konfigurasi PJ Laundry.</p>
        <div className="ws-outlets">{data.outlets.map((outlet) => <article key={outlet.id}>
            <span className={`ws-badge ws-badge--${outlet.is_active ? 'paid' : 'cancelled'}`}>{outlet.is_active ? 'Beroperasi' : 'Tutup sementara'}</span>
            <h3>{outlet.name}</h3><p>{outlet.address}</p><p>{outlet.phone}</p>
            <small>{outlet.opening_time}–{outlet.closing_time} · {outlet.capacity_kg} kg/hari</small>
        </article>)}</div>
    </section>;
}

export default function WorkspacePage({ data }) {
    const [orders, setOrders] = useState(data.orders);
    const [modal, setModal] = useState(() => data.oldService ? {
        type: 'service', restore: true, service: data.services.find((service) => String(service.id) === String(data.oldService.id)) ?? null,
    } : null);
    const [notice, setNotice] = useState(data.flash ?? '');
    const [error, setError] = useState('');
    const [revision, setRevision] = useState(0);
    const selectedOrder = modal?.order ? orders.find((order) => order.id === modal.order.id) ?? modal.order : null;
    const context = { workspace: data.workspace, tab: data.tab, outlet: data.outlet, filter: data.filter, payment: data.paymentFilter, q: data.search, page: data.pagination.page };
    const titles = { dashboard: data.workspace === 'cashier' ? 'Operasional outlet' : 'Ringkasan admin', orders: 'Pesanan pelanggan', services: 'Kelola layanan', outlets: 'Outlet', staff: 'Staf', reports: 'Laporan transaksi' };

    async function openReceipt(order) {
        setError('');
        try {
            const result = await requestJson(order.receiptUrl);
            setModal({ type: 'receipt', receipt: result.receipt });
        } catch (failure) {
            setError(failure.message);
            setModal(null);
        }
    }

    function paymentSaved(receipt) {
        setOrders((current) => current.map((order) => order.id === selectedOrder.id ? { ...order, paid: true } : order));
        setRevision((current) => current + 1);
        setNotice('Pembayaran berhasil dicatat.');
        setModal({ type: 'receipt', receipt });
    }

    return <div className="ws-shell">
        <Sidebar data={data} />
        <div className="ws-main">
            <header className="ws-header">
                <div><span className="ws-eyebrow">PJ LAUNDRY · {data.workspace === 'cashier' ? 'OUTLET' : 'ADMIN'}</span><h1>{titles[data.tab]}</h1></div>
                <div className="ws-header__meta"><OutletSwitcher data={data} /><span className="ws-user">{data.userName}</span></div>
            </header>
            {notice && <div className="ws-notice" role="status">{notice}<button onClick={() => setNotice('')} aria-label="Tutup pemberitahuan">×</button></div>}
            {(error || data.errors.length > 0) && <p className="ws-error" role="alert">{error || data.errors[0]}</p>}
            {data.tab === 'dashboard' && <>
                <SummaryCards data={data} revision={revision} />
                <section className="ws-panel">
                    <div className="ws-section-heading"><div><span className="ws-eyebrow">ANTREAN</span><h2>Pesanan terbaru</h2></div>
                        <a className="ws-text-link" href={workspaceUrl(data.urls.workspace, { workspace: data.workspace, tab: 'orders', outlet: data.outlet })}>Semua pesanan</a>
                    </div>
                    <OrdersList orders={orders} compact onOpen={(order) => setModal({ type: 'detail', order })} />
                </section>
            </>}
            {data.tab === 'orders' && <section className="ws-panel">
                <OrderFilters data={data} />
                <OrdersList orders={orders} pagination={data.pagination} onOpen={(order) => setModal({ type: 'detail', order })} />
            </section>}
            {data.tab === 'reports' && <ReportsPage data={data} revision={revision} />}
            {data.tab === 'services' && <ServicesPage data={data} onEdit={(service) => setModal({ type: 'service', service })} />}
            {data.tab === 'outlets' && <OutletsPage data={data} />}
            {data.tab === 'staff' && <EmptyState title="Pengelolaan staf belum tersedia">Data akun staf dan penugasan outlet memerlukan dukungan backend.</EmptyState>}
        </div>
        {modal?.type === 'detail' && <WorkspaceDialog key="detail" title={selectedOrder.number} onClose={() => setModal(null)}>
            <OrderDetail order={selectedOrder} statuses={data.statuses} context={context}
                onPayment={() => setModal({ type: 'payment', order: selectedOrder })}
                onReceipt={() => openReceipt(selectedOrder)} />
        </WorkspaceDialog>}
        {modal?.type === 'payment' && <PaymentDialog key={selectedOrder.id} order={selectedOrder} onPaid={paymentSaved} onClose={() => setModal(null)} />}
        {modal?.type === 'receipt' && <ReceiptDialog receipt={modal.receipt} logoUrl={data.logoUrl} onClose={() => setModal(null)} />}
        {modal?.type === 'service' && <ServiceDialog service={modal.service} data={data} restore={modal.restore} onClose={() => setModal(null)} />}
    </div>;
}
