import { useState } from 'react';
import { saveAuth } from '../lib/auth.js';

/**
 * Halaman Login PJ Laundry.
 * Mendukung mode login dan daftar (register).
 *
 * @param {{ onLoginSuccess: (user: object) => void, logoUrl: string, initialNotice?: string }} props
 */
function LoginPage({ onLoginSuccess, logoUrl, initialNotice = '' }) {
    const [mode, setMode] = useState('login'); // 'login' | 'register'
    const [form, setForm] = useState({
        name: '',
        email: '',
        phone: '',
        password: '',
        password_confirmation: '',
    });
    const [errors, setErrors] = useState({});
    const [generalError, setGeneralError] = useState(initialNotice);
    const [isSubmitting, setIsSubmitting] = useState(false);

    function handleChange(event) {
        const { name, value } = event.target;
        setForm((prev) => ({ ...prev, [name]: value }));
        // Hapus error field yang sedang diketik
        if (errors[name]) {
            setErrors((prev) => ({ ...prev, [name]: undefined }));
        }
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setGeneralError('');
        setErrors({});
        setIsSubmitting(true);

        const endpoint = mode === 'login' ? '/api/v1/auth/login' : '/api/v1/auth/register';
        const body =
            mode === 'login'
                ? { email: form.email, password: form.password }
                : {
                      name: form.name,
                      email: form.email,
                      phone: form.phone || undefined,
                      password: form.password,
                      password_confirmation: form.password_confirmation,
                  };

        try {
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                },
                body: JSON.stringify(body),
            });

            const data = await response.json();

            if (!response.ok) {
                if (response.status === 422 && data.errors) {
                    // Validasi Laravel: flat-kan pesan pertama tiap field
                    const fieldErrors = Object.fromEntries(
                        Object.entries(data.errors).map(([field, messages]) => [
                            field,
                            messages[0],
                        ]),
                    );
                    setErrors(fieldErrors);
                } else {
                    setGeneralError(data.message || 'Terjadi kesalahan. Coba lagi.');
                }
                return;
            }

            saveAuth(data.token, data.user);
            onLoginSuccess(data.user);
        } catch {
            setGeneralError('Gagal terhubung ke server. Periksa koneksi internet Anda.');
        } finally {
            setIsSubmitting(false);
        }
    }

    function switchMode() {
        setMode((prev) => (prev === 'login' ? 'register' : 'login'));
        setErrors({});
        setGeneralError('');
    }

    return (
        <div className="login-page flex min-h-screen items-center justify-center bg-butter px-4 py-12">
            <div className="login-card w-full max-w-sm border border-ink/15 bg-paper p-8 shadow-[6px_8px_0_0_rgba(35,52,65,0.08)]">
                {/* Header kartu */}
                <div className="mb-8 text-center">
                    {logoUrl && (
                        <img
                            className="mx-auto mb-3 h-12 w-12 object-contain"
                            src={logoUrl}
                            alt="Logo PJ Laundry"
                            width="48"
                            height="48"
                        />
                    )}
                    <h1 className="font-display text-2xl font-semibold text-ink">
                        {mode === 'login' ? 'Masuk ke akun' : 'Daftar akun baru'}
                    </h1>
                    <p className="mt-1 text-sm text-ink/60">
                        {mode === 'login'
                            ? 'Masuk untuk melacak pesananmu.'
                            : 'Buat akun dan mulai pesan sekarang.'}
                    </p>
                </div>

                {/* Error umum */}
                {generalError && (
                    <div
                        className="mb-5 border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700"
                        role="alert"
                    >
                        {generalError}
                    </div>
                )}

                <form onSubmit={handleSubmit} noValidate>
                    <div className="flex flex-col gap-4">
                        {/* Nama (hanya register) */}
                        {mode === 'register' && (
                            <div className="form-group">
                                <label
                                    htmlFor="login-name"
                                    className="mb-1 block text-sm font-semibold text-ink"
                                >
                                    Nama lengkap
                                </label>
                                <input
                                    id="login-name"
                                    type="text"
                                    name="name"
                                    autoComplete="name"
                                    className={`login-input w-full border bg-white px-3 py-2.5 text-sm text-ink placeholder-ink/40 focus:outline-none focus:ring-2 focus:ring-laundry-blue ${errors.name ? 'border-red-400' : 'border-ink/25'}`}
                                    placeholder="Nama kamu"
                                    value={form.name}
                                    onChange={handleChange}
                                    required
                                />
                                {errors.name && (
                                    <p className="mt-1 text-xs text-red-600">{errors.name}</p>
                                )}
                            </div>
                        )}

                        {/* Email */}
                        <div className="form-group">
                            <label
                                htmlFor="login-email"
                                className="mb-1 block text-sm font-semibold text-ink"
                            >
                                Email
                            </label>
                            <input
                                id="login-email"
                                type="email"
                                name="email"
                                autoComplete="email"
                                className={`login-input w-full border bg-white px-3 py-2.5 text-sm text-ink placeholder-ink/40 focus:outline-none focus:ring-2 focus:ring-laundry-blue ${errors.email ? 'border-red-400' : 'border-ink/25'}`}
                                placeholder="email@kamu.com"
                                value={form.email}
                                onChange={handleChange}
                                required
                            />
                            {errors.email && (
                                <p className="mt-1 text-xs text-red-600">{errors.email}</p>
                            )}
                        </div>

                        {/* No. HP (hanya register) */}
                        {mode === 'register' && (
                            <div className="form-group">
                                <label
                                    htmlFor="login-phone"
                                    className="mb-1 block text-sm font-semibold text-ink"
                                >
                                    No. HP{' '}
                                    <span className="font-normal text-ink/50">(opsional)</span>
                                </label>
                                <input
                                    id="login-phone"
                                    type="tel"
                                    name="phone"
                                    autoComplete="tel"
                                    className={`login-input w-full border bg-white px-3 py-2.5 text-sm text-ink placeholder-ink/40 focus:outline-none focus:ring-2 focus:ring-laundry-blue ${errors.phone ? 'border-red-400' : 'border-ink/25'}`}
                                    placeholder="08xx-xxxx-xxxx"
                                    value={form.phone}
                                    onChange={handleChange}
                                />
                                {errors.phone && (
                                    <p className="mt-1 text-xs text-red-600">{errors.phone}</p>
                                )}
                            </div>
                        )}

                        {/* Password */}
                        <div className="form-group">
                            <label
                                htmlFor="login-password"
                                className="mb-1 block text-sm font-semibold text-ink"
                            >
                                Password
                            </label>
                            <input
                                id="login-password"
                                type="password"
                                name="password"
                                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                                className={`login-input w-full border bg-white px-3 py-2.5 text-sm text-ink placeholder-ink/40 focus:outline-none focus:ring-2 focus:ring-laundry-blue ${errors.password ? 'border-red-400' : 'border-ink/25'}`}
                                placeholder={mode === 'register' ? 'Minimal 8 karakter' : '••••••••'}
                                value={form.password}
                                onChange={handleChange}
                                required
                            />
                            {errors.password && (
                                <p className="mt-1 text-xs text-red-600">{errors.password}</p>
                            )}
                        </div>

                        {/* Konfirmasi password (hanya register) */}
                        {mode === 'register' && (
                            <div className="form-group">
                                <label
                                    htmlFor="login-confirm"
                                    className="mb-1 block text-sm font-semibold text-ink"
                                >
                                    Konfirmasi password
                                </label>
                                <input
                                    id="login-confirm"
                                    type="password"
                                    name="password_confirmation"
                                    autoComplete="new-password"
                                    className={`login-input w-full border bg-white px-3 py-2.5 text-sm text-ink placeholder-ink/40 focus:outline-none focus:ring-2 focus:ring-laundry-blue ${errors.password_confirmation ? 'border-red-400' : 'border-ink/25'}`}
                                    placeholder="Ulangi password"
                                    value={form.password_confirmation}
                                    onChange={handleChange}
                                    required
                                />
                                {errors.password_confirmation && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {errors.password_confirmation}
                                    </p>
                                )}
                            </div>
                        )}
                    </div>

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="mt-6 inline-flex min-h-11 w-full items-center justify-center border-2 border-ink bg-ink px-4 py-2.5 text-sm font-bold text-white transition hover:bg-ink/85 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-laundry-blue disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {isSubmitting
                            ? 'Memproses...'
                            : mode === 'login'
                              ? 'Masuk'
                              : 'Daftar'}
                    </button>
                </form>

                {/* Ganti mode */}
                <p className="mt-6 text-center text-sm text-ink/60">
                    {mode === 'login' ? 'Belum punya akun?' : 'Sudah punya akun?'}{' '}
                    <button
                        type="button"
                        className="font-semibold text-ink underline underline-offset-2 hover:no-underline"
                        onClick={switchMode}
                    >
                        {mode === 'login' ? 'Daftar di sini' : 'Masuk'}
                    </button>
                </p>
            </div>
        </div>
    );
}

export default LoginPage;
