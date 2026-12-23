import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
    plugins: [
        laravel({
            input: [
                'resources/css/app.css',
                'resources/js/entries/landing.jsx',
                'resources/js/entries/login.jsx',
                'resources/js/entries/order.jsx',
                'resources/js/entries/workspace.jsx',
                'resources/js/entries/staff-login.jsx',
                'resources/js/entries/welcome.js',
            ],
            refresh: true,
        }),
        react(),
        tailwindcss(),
    ],
    server: {
        watch: {
            ignored: ['**/storage/framework/views/**'],
        },
    },
});
