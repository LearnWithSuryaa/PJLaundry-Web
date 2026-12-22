import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import LoginPage from '../pages/LoginPage.jsx';
import '../../css/app.css';

function LoginApp() {
    const logoUrl = document.getElementById('pj-laundry-login-root')?.dataset?.logoUrl ?? '';

    function handleLoginSuccess() {
        // Redirect ke halaman pemesanan setelah login berhasil
        window.location.href = '/pesan';
    }

    return <LoginPage onLoginSuccess={handleLoginSuccess} logoUrl={logoUrl} />;
}

const rootElement = document.getElementById('pj-laundry-login-root');

if (rootElement) {
    createRoot(rootElement).render(
        <React.StrictMode>
            <LoginApp />
        </React.StrictMode>,
    );
}
