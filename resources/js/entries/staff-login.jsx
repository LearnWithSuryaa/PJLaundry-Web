import React from 'react';
import { createRoot } from 'react-dom/client';
import { csrfToken } from '../lib/workspace.js';
import '../../css/app.css';

function StaffLogin({ config }) {
    return (
        <main className="login-page flex min-h-screen items-center justify-center bg-butter px-4 py-12">
            <section className="login-card w-full max-w-sm border border-ink/15 bg-paper p-8 shadow-[6px_8px_0_0_rgba(35,52,65,0.08)]">
                <div className="mb-8 text-center">
                    <img className="mx-auto mb-3 h-12 w-12 object-contain" src={config.logo} alt="Logo PJ Laundry" width="48" height="48" />
                    <h1 className="font-display text-2xl font-semibold text-ink">Masuk ke panel admin</h1>
                    <p className="mt-1 text-sm text-ink/60">Gunakan akun staf PJ Laundry untuk mengelola layanan dan pesanan.</p>
                </div>
                {config.errors.length > 0 && <p role="alert" className="mb-5 border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700">{config.errors[0]}</p>}
                <form method="POST" action={config.action} className="grid gap-4">
                    <input type="hidden" name="_token" value={csrfToken()} />
                    <label className="grid gap-1 text-sm font-semibold text-ink">Email
                        <input className="login-input w-full border border-ink/25 bg-white px-3 py-2.5" type="email" name="email" defaultValue={config.email} autoComplete="username" required />
                    </label>
                    <label className="grid gap-1 text-sm font-semibold text-ink">Kata sandi
                        <input className="login-input w-full border border-ink/25 bg-white px-3 py-2.5" type="password" name="password" autoComplete="current-password" required />
                    </label>
                    <button className="mt-2 min-h-11 border-2 border-ink bg-ink px-4 py-2.5 text-sm font-bold text-white hover:bg-ink/85" type="submit">Masuk</button>
                </form>
                <p className="mt-6 text-center text-sm"><a className="font-semibold text-ink underline" href={config.home}>Kembali ke halaman utama</a></p>
            </section>
        </main>
    );
}

const root = document.getElementById('pj-staff-login-root');
if (root) createRoot(root).render(<StaffLogin config={JSON.parse(root.dataset.config)} />);
