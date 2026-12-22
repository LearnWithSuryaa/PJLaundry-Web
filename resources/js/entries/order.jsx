import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import LoginPage from '../pages/LoginPage.jsx';
import OrderPage from '../pages/OrderPage.jsx';
import { authHeaders, clearAuth, getUser, isAuthenticated } from '../lib/auth.js';
import '../../css/app.css';

function OrderApp() {
    const rootEl = document.getElementById('pj-laundry-order-root');
    const profile = JSON.parse(rootEl?.dataset?.profile ?? '{}');

    const [user, setUser] = useState(() => (isAuthenticated() ? getUser() : null));
    const [authNotice, setAuthNotice] = useState('');
    const logoUrl = profile.logo_url ?? '';

    useEffect(() => {
        if (!isAuthenticated()) {
            return;
        }

        let cancelled = false;

        fetch('/api/v1/auth/me', {
            headers: { Accept: 'application/json', ...authHeaders() },
        })
            .then((response) => {
                if (response.status === 401 && !cancelled) {
                    clearAuth();
                    setUser(null);
                    setAuthNotice('Sesi login tidak valid atau telah berakhir. Silakan masuk kembali.');
                }
            })
            .catch(() => {
                // Abaikan error jaringan agar UI tetap bisa dipakai saat offline sesaat
            });

        return () => {
            cancelled = true;
        };
    }, []);

    function handleLoginSuccess(loggedInUser) {
        setAuthNotice('');
        setUser(loggedInUser);
    }

    function handleLogout(notice = '') {
        setAuthNotice(typeof notice === 'string' ? notice : '');
        setUser(null);
    }

    if (!user) {
        return (
            <LoginPage
                onLoginSuccess={handleLoginSuccess}
                logoUrl={logoUrl}
                initialNotice={authNotice}
            />
        );
    }

    return <OrderPage profile={profile} user={user} onLogout={handleLogout} />;
}

const rootElement = document.getElementById('pj-laundry-order-root');

if (rootElement) {
    createRoot(rootElement).render(
        <React.StrictMode>
            <OrderApp />
        </React.StrictMode>,
    );
}
