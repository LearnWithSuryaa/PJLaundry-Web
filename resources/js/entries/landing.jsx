import React from 'react';
import { createRoot } from 'react-dom/client';
import LaundryPage from '../pages/LaundryPage.jsx';
import '../../css/app.css';

const rootElement = document.getElementById('pj-laundry-root');

if (rootElement) {
    const profile = JSON.parse(rootElement.dataset.profile ?? '{}');

    createRoot(rootElement).render(
        <React.StrictMode>
            <LaundryPage profile={profile} />
        </React.StrictMode>,
    );
}
