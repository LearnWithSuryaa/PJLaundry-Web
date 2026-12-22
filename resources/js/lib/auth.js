/**
 * Utilitas autentikasi JWT untuk sisi klien.
 * Token disimpan di localStorage dengan key 'pjl_token'.
 */

const TOKEN_KEY = 'pjl_token';
const USER_KEY = 'pjl_user';

/**
 * Simpan token dan data user ke localStorage.
 * @param {string} token
 * @param {object} user
 */
export function saveAuth(token, user) {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
}

/**
 * Hapus token dan data user dari localStorage (logout).
 */
export function clearAuth() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
}

/**
 * Ambil token yang tersimpan.
 * @returns {string|null}
 */
export function getToken() {
    return localStorage.getItem(TOKEN_KEY);
}

/**
 * Ambil data user yang tersimpan.
 * @returns {object|null}
 */
export function getUser() {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    try {
        return JSON.parse(raw);
    } catch {
        return null;
    }
}

/**
 * Periksa apakah pengguna sedang login (ada token tersimpan).
 * @returns {boolean}
 */
export function isAuthenticated() {
    return Boolean(getToken());
}

/**
 * Header Authorization untuk permintaan API.
 * @returns {object}
 */
export function authHeaders() {
    const token = getToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
}
