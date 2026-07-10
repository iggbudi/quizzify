/**
 * Local-only study session memory (localStorage).
 * Not synced to server / multi-device.
 */

export const HISTORY_STORAGE_KEY = 'quizify.studySessions.v1';
export const HISTORY_MAX_SESSIONS = 20;
export const MATERI_PREVIEW_LEN = 120;

/**
 * @typedef {{
 *   id: string,
 *   createdAt: string,
 *   matkul: string,
 *   materiPreview: string,
 *   jumlahSoal: number,
 *   data: { rangkuman: string[], kuis: object[] }
 * }} StudySession
 */

/**
 * @returns {StudySession[]}
 */
export function listSessions() {
    try {
        const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return [];
        return parsed.filter(isValidSessionShape);
    } catch {
        return [];
    }
}

/**
 * @param {string} id
 * @returns {StudySession|null}
 */
export function getSession(id) {
    return listSessions().find((s) => s.id === id) ?? null;
}

/**
 * @param {Omit<StudySession, 'id'|'createdAt'> & { id?: string, createdAt?: string }} partial
 * @returns {{ session: StudySession|null, error: string|null }}
 */
export function saveSession(partial) {
    if (!partial?.data?.rangkuman || !partial?.data?.kuis) {
        return { session: null, error: 'Data sesi tidak lengkap.' };
    }

    const session = {
        id: partial.id || createId(),
        createdAt: partial.createdAt || new Date().toISOString(),
        matkul: sanitizeLabel(partial.matkul || ''),
        materiPreview: String(partial.materiPreview || '').slice(0, MATERI_PREVIEW_LEN),
        jumlahSoal: Number(partial.jumlahSoal) || partial.data.kuis.length || 0,
        data: {
            rangkuman: partial.data.rangkuman.map((p) => String(p)),
            kuis: partial.data.kuis,
        },
    };

    let sessions = listSessions().filter((s) => s.id !== session.id);
    sessions.unshift(session);
    sessions = sessions.slice(0, HISTORY_MAX_SESSIONS);

    try {
        localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(sessions));
        return { session, error: null };
    } catch (err) {
        // Quota: drop oldest and retry once
        try {
            sessions = sessions.slice(0, Math.max(1, Math.floor(HISTORY_MAX_SESSIONS / 2)));
            sessions.unshift(session);
            sessions = sessions.slice(0, HISTORY_MAX_SESSIONS);
            localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(sessions));
            return { session, error: null };
        } catch {
            return {
                session: null,
                error:
                    'Penyimpanan browser penuh. Hapus beberapa riwayat, lalu coba lagi.',
            };
        }
    }
}

/**
 * @param {string} id
 * @returns {boolean}
 */
export function deleteSession(id) {
    const next = listSessions().filter((s) => s.id !== id);
    try {
        localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
        return true;
    } catch {
        return false;
    }
}

/**
 * @returns {boolean}
 */
export function clearAllSessions() {
    try {
        localStorage.removeItem(HISTORY_STORAGE_KEY);
        return true;
    } catch {
        return false;
    }
}

/**
 * @param {string} materi
 * @returns {string}
 */
export function previewFromMateri(materi) {
    const t = String(materi || '').replace(/\s+/g, ' ').trim();
    if (!t) return '';
    return t.length <= MATERI_PREVIEW_LEN
        ? t
        : t.slice(0, MATERI_PREVIEW_LEN - 1) + '…';
}

/**
 * @param {StudySession} session
 * @returns {string}
 */
export function sessionTitle(session) {
    const matkul = (session.matkul || '').trim();
    if (matkul) return matkul;
    if (session.materiPreview) return session.materiPreview;
    return 'Sesi belajar';
}

function createId() {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
        return crypto.randomUUID();
    }
    return 's_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 9);
}

function sanitizeLabel(label) {
    return String(label).replace(/\s+/g, ' ').trim().slice(0, 80);
}

/**
 * @param {unknown} s
 * @returns {s is StudySession}
 */
function isValidSessionShape(s) {
    if (!s || typeof s !== 'object') return false;
    const o = /** @type {Record<string, unknown>} */ (s);
    if (typeof o.id !== 'string' || typeof o.createdAt !== 'string') return false;
    const data = o.data;
    if (!data || typeof data !== 'object') return false;
    const d = /** @type {Record<string, unknown>} */ (data);
    return Array.isArray(d.rangkuman) && Array.isArray(d.kuis);
}
