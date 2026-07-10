import {
    MATERI_MIN,
    MATERI_MAX,
    extractMateriFromPdfFile,
} from './pdfExtract';
import {
    listSessions,
    saveSession,
    deleteSession,
    clearAllSessions,
    getSession,
    previewFromMateri,
    sessionTitle,
} from './studyHistory';

let quizState = {
    total: 0,
    answered: 0,
    correct: 0,
    answeredKeys: new Set(),
    wrongItems: [],
};

let resultData = null;
let loadingStageTimer = null;
let activeSessionId = null;

const TINGKAT_BADGE = {
    mudah: 'badge-tingkat mudah',
    sedang: 'badge-tingkat sedang',
    sulit: 'badge-tingkat sulit',
};

function asStringList(value) {
    if (!Array.isArray(value)) return [];
    return value
        .map((v) => (typeof v === 'string' || typeof v === 'number' ? String(v).trim() : ''))
        .filter(Boolean);
}

/** Normalize API / history payload (structured or legacy flat). */
function normalizeResultData(raw) {
    if (!raw || typeof raw !== 'object') return null;

    let struktur = null;
    let flat = [];

    if (raw.rangkuman_struktur && typeof raw.rangkuman_struktur === 'object') {
        struktur = {
            inti: asStringList(raw.rangkuman_struktur.inti),
            istilah: asStringList(raw.rangkuman_struktur.istilah),
            tips_ujian: asStringList(
                raw.rangkuman_struktur.tips_ujian || raw.rangkuman_struktur.tips
            ),
        };
    } else if (Array.isArray(raw.rangkuman)) {
        struktur = {
            inti: asStringList(raw.rangkuman),
            istilah: [],
            tips_ujian: [],
        };
    } else if (raw.rangkuman && typeof raw.rangkuman === 'object') {
        struktur = {
            inti: asStringList(raw.rangkuman.inti || raw.rangkuman.poin),
            istilah: asStringList(raw.rangkuman.istilah),
            tips_ujian: asStringList(raw.rangkuman.tips_ujian || raw.rangkuman.tips),
        };
    }

    if (!struktur) return null;

    flat = [...struktur.inti, ...struktur.istilah, ...struktur.tips_ujian];
    if (flat.length === 0 || !Array.isArray(raw.kuis) || raw.kuis.length === 0) {
        return null;
    }

    const kuis = raw.kuis.map((item) => ({
        ...item,
        tingkat: ['mudah', 'sedang', 'sulit'].includes(
            String(item?.tingkat || '').toLowerCase()
        )
            ? String(item.tingkat).toLowerCase()
            : 'sedang',
        topik: item?.topik ? String(item.topik) : '',
        penjelasan: item?.penjelasan ? String(item.penjelasan) : '',
    }));

    return {
        ...raw,
        rangkuman: flat,
        rangkuman_struktur: struktur,
        kuis,
    };
}

function appendBulletSection(parent, title, items) {
    if (!items || items.length === 0) return;

    const block = document.createElement('div');
    const h = document.createElement('h4');
    h.className = 'font-semibold text-ink mb-1 font-display';
    h.textContent = title;
    block.appendChild(h);

    const ul = document.createElement('ul');
    ul.className = 'list-disc pl-5 space-y-1 text-ink';
    items.forEach((poin) => {
        const li = document.createElement('li');
        li.textContent = poin;
        ul.appendChild(li);
    });
    block.appendChild(ul);
    parent.appendChild(block);
}

function renderRangkumanUI(data) {
    const structuredEl = document.getElementById('rangkumanStructured');
    const flatList = document.getElementById('rangkumanList');
    if (!structuredEl || !flatList) return;

    structuredEl.replaceChildren();
    flatList.replaceChildren();
    flatList.classList.add('hidden');

    const s = data.rangkuman_struktur;
    const hasStruktur =
        s &&
        (s.inti?.length || s.istilah?.length || s.tips_ujian?.length);

    if (hasStruktur && (s.istilah?.length > 0 || s.tips_ujian?.length > 0 || s.inti?.length > 0)) {
        appendBulletSection(structuredEl, 'Inti materi', s.inti || []);
        appendBulletSection(structuredEl, 'Istilah kunci', s.istilah || []);
        appendBulletSection(structuredEl, 'Tips & jebakan ujian', s.tips_ujian || []);
        // If only inti filled (legacy), still show one labeled block
        if (structuredEl.childElementCount === 0 && (data.rangkuman || []).length) {
            appendBulletSection(structuredEl, 'Poin kunci', data.rangkuman);
        }
    } else {
        flatList.classList.remove('hidden');
        (data.rangkuman || []).forEach((poin) => {
            const li = document.createElement('li');
            li.textContent = poin;
            flatList.appendChild(li);
        });
    }
}

function updateReviewPanel() {
    const panel = document.getElementById('reviewWrongPanel');
    const list = document.getElementById('reviewWrongList');
    if (!panel || !list) return;

    list.replaceChildren();
    const items = quizState.wrongItems || [];

    if (items.length === 0) {
        panel.classList.add('hidden');
        return;
    }

    panel.classList.remove('hidden');
    items.forEach((w) => {
        const li = document.createElement('li');
        li.className = 'review-item';

        const q = document.createElement('p');
        q.className = 'font-medium text-ink';
        q.textContent = w.index + '. ' + w.soal;
        li.appendChild(q);

        const meta = document.createElement('p');
        meta.className = 'meta-line mt-1';
        meta.textContent =
            'Jawabanmu: ' +
            w.jawabanUser +
            ' · Benar: ' +
            w.jawabanBenar;
        li.appendChild(meta);

        if (w.penjelasan) {
            const expl = document.createElement('p');
            expl.className = 'text-xs text-ink mt-1';
            expl.textContent = w.penjelasan;
            li.appendChild(expl);
        }

        list.appendChild(li);
    });
}

const LOADING_STAGES = [
    'Membaca & memahami materi…',
    'Menyusun rangkuman kunci…',
    'Membuat soal latihan…',
    'Menyusun opsi & penjelasan…',
];

function formatCount(n) {
    return n.toLocaleString('id-ID');
}

function updateCharCounter() {
    const input = document.getElementById('materiInput');
    const counter = document.getElementById('charCounter');
    const hint = document.getElementById('charHint');
    if (!input || !counter) return;

    const len = input.value.length;
    counter.textContent = formatCount(len) + ' / ' + formatCount(MATERI_MAX);

    counter.classList.remove('is-warn', 'is-danger', 'is-ok');
    if (len > MATERI_MAX) {
        counter.classList.add('is-danger');
    } else if (len >= MATERI_MAX * 0.9) {
        counter.classList.add('is-warn');
    } else if (len >= MATERI_MIN) {
        counter.classList.add('is-ok');
    }

    if (hint) {
        if (len === 0) {
            hint.textContent = 'Min. ' + MATERI_MIN + ' karakter untuk generate';
        } else if (len < MATERI_MIN) {
            hint.textContent =
                'Kurang ' + (MATERI_MIN - len) + ' karakter lagi';
        } else if (len > MATERI_MAX) {
            hint.textContent =
                'Melebihi batas — potong per bab (maks. ' +
                formatCount(MATERI_MAX) +
                ')';
        } else {
            hint.textContent = 'Siap di-generate';
        }
    }
}

function setPdfStatus(message, isError = false) {
    const el = document.getElementById('pdfStatus');
    if (!el) return;
    if (!message) {
        el.classList.add('hidden');
        el.textContent = '';
        return;
    }
    el.textContent = message;
    el.classList.remove('hidden', 'text-danger', 'text-ok', 'text-muted');
    el.classList.add(isError ? 'text-danger' : 'text-ok');
}

async function handlePdfFile(file) {
    if (!file) return;
    const input = document.getElementById('materiInput');
    const errorMsg = document.getElementById('errorMsg');
    setPdfStatus('Mengekstrak teks dari PDF…');
    errorMsg?.classList.add('hidden');

    try {
        const { text, truncated, originalLength } =
            await extractMateriFromPdfFile(file);
        if (input) {
            input.value = text;
            updateCharCounter();
        }
        let msg =
            'Berhasil: ' +
            formatCount(Math.min(originalLength, MATERI_MAX)) +
            ' karakter dari “' +
            file.name +
            '”.';
        if (truncated) {
            msg +=
                ' Teks dipotong ke ' +
                formatCount(MATERI_MAX) +
                ' karakter (sisa bab bisa di-generate terpisah).';
        }
        setPdfStatus(msg, false);
    } catch (err) {
        const message =
            err instanceof Error ? err.message : 'Gagal membaca PDF.';
        setPdfStatus(message, true);
        showError(message);
    }
}

function updateProgressUI() {
    const el = document.getElementById('progressCounter');
    if (!el) return;
    el.textContent =
        quizState.answered +
        '/' +
        quizState.total +
        ' terjawab (' +
        quizState.correct +
        ' benar)';
}

function startLoadingStages() {
    const stageEl = document.getElementById('loadingStage');
    if (!stageEl) return;

    let index = 0;
    stageEl.textContent = LOADING_STAGES[0];

    if (loadingStageTimer) {
        clearInterval(loadingStageTimer);
    }

    loadingStageTimer = setInterval(() => {
        index = Math.min(index + 1, LOADING_STAGES.length - 1);
        stageEl.textContent = LOADING_STAGES[index];
        if (index >= LOADING_STAGES.length - 1 && loadingStageTimer) {
            clearInterval(loadingStageTimer);
            loadingStageTimer = null;
        }
    }, 4500);
}

function stopLoadingStages() {
    if (loadingStageTimer) {
        clearInterval(loadingStageTimer);
        loadingStageTimer = null;
    }
}

function showError(message) {
    const errorMsg = document.getElementById('errorMsg');
    const emptyState = document.getElementById('emptyState');
    if (!errorMsg) return;
    errorMsg.textContent = message;
    errorMsg.classList.remove('hidden');
    emptyState?.classList.remove('hidden');
}

function messageFromValidationErrors(errors) {
    if (!errors || typeof errors !== 'object') return null;
    const firstKey = Object.keys(errors)[0];
    if (!firstKey) return null;
    const val = errors[firstKey];
    if (Array.isArray(val) && val[0]) return String(val[0]);
    if (typeof val === 'string') return val;
    return null;
}

function mapHttpError(status, res) {
    if (status === 419) {
        return 'Sesi formulir kedaluwarsa. Muat ulang halaman, lalu coba lagi.';
    }
    if (status === 429) {
        return 'Terlalu banyak permintaan. Tunggu sekitar 1 menit, lalu coba lagi.';
    }
    if (status === 422) {
        return (
            res?.message ||
            messageFromValidationErrors(res?.errors) ||
            'Materi tidak valid. Periksa panjang teks (min. 50 karakter) dan coba lagi.'
        );
    }
    if (status >= 500) {
        return (
            res?.message ||
            'Server sedang kesulitan memproses AI. Silakan coba beberapa saat lagi.'
        );
    }
    return res?.message || 'Gagal memproses permintaan. Silakan coba lagi.';
}

async function generateBelajar() {
    const materi = document.getElementById('materiInput').value;
    const btn = document.getElementById('generateBtn');
    const btnText = document.getElementById('btnText');
    const errorMsg = document.getElementById('errorMsg');
    const loading = document.getElementById('loading');
    const emptyState = document.getElementById('emptyState');
    const resultContainer = document.getElementById('resultContainer');

    if (materi.length < MATERI_MIN) {
        showError(
            'Materi terlalu pendek (min. ' +
                MATERI_MIN +
                ' karakter). Tempel modul/slide atau unggah PDF berteks.'
        );
        return;
    }

    if (materi.length > MATERI_MAX) {
        showError(
            'Materi terlalu panjang (maks. ' +
                formatCount(MATERI_MAX) +
                ' karakter). Potong per bab, lalu generate bertahap.'
        );
        return;
    }

    errorMsg.classList.add('hidden');
    emptyState.classList.add('hidden');
    resultContainer.classList.add('hidden');
    document.getElementById('actionButtons').classList.add('hidden');
    resultData = null;
    loading.classList.remove('hidden');
    loading.classList.add('flex');
    startLoadingStages();
    btn.disabled = true;
    btnText.innerText = 'Memproses…';

    try {
        const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content;
        const response = await fetch('/api/generate', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
                'X-CSRF-TOKEN': csrfToken ?? '',
            },
            body: JSON.stringify({
                materi,
                jumlah_soal: parseInt(document.getElementById('jumlahSoal').value, 10),
                tingkat_soal:
                    document.getElementById('tingkatSoal')?.value || 'campuran',
            }),
        });

        let res = null;
        const raw = await response.text();
        try {
            res = raw ? JSON.parse(raw) : null;
        } catch {
            if (!response.ok) {
                throw new Error(mapHttpError(response.status, null));
            }
            throw new Error('Respons server tidak valid. Coba muat ulang halaman.');
        }

        if (!response.ok || !res?.success) {
            showError(mapHttpError(response.status, res));
            return;
        }

        const normalized = normalizeResultData(res.data);
        if (!normalized) {
            showError('Format hasil AI tidak dikenali. Silakan coba lagi.');
            return;
        }
        renderResult(normalized, { persist: true });
    } catch (err) {
        const isNetwork =
            err instanceof TypeError &&
            (/fetch|network|failed/i.test(err.message) || err.message === 'Failed to fetch');
        const fallback = isNetwork
            ? 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.'
            : err instanceof Error
              ? err.message
              : 'Terjadi kesalahan. Silakan coba lagi.';
        showError(fallback);
    } finally {
        stopLoadingStages();
        loading.classList.add('hidden');
        loading.classList.remove('flex');
        btn.disabled = false;
        btnText.innerText = 'Gas. Rangkum + bikin kuis';
    }
}

function showHistorySaveMsg(message, isError = false) {
    const el = document.getElementById('historySaveMsg');
    if (!el) return;
    if (!message) {
        el.classList.add('hidden');
        el.textContent = '';
        return;
    }
    el.textContent = message;
    el.classList.remove('hidden', 'text-ok', 'text-danger');
    el.classList.add(isError ? 'text-danger' : 'text-ok');
}

function formatSessionDate(iso) {
    try {
        return new Date(iso).toLocaleString('id-ID', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    } catch {
        return iso;
    }
}

function renderHistoryList() {
    const list = document.getElementById('historyList');
    const empty = document.getElementById('historyEmpty');
    const clearBtn = document.getElementById('btnClearHistory');
    if (!list || !empty) return;

    const sessions = listSessions();
    list.replaceChildren();

    if (sessions.length === 0) {
        list.hidden = true;
        empty.classList.remove('hidden');
        if (clearBtn) clearBtn.disabled = true;
        return;
    }

    empty.classList.add('hidden');
    list.hidden = false;
    if (clearBtn) clearBtn.disabled = false;

    sessions.forEach((session) => {
        const li = document.createElement('li');
        li.className = 'history-item';
        li.dataset.sessionId = session.id;

        const info = document.createElement('div');
        info.className = 'min-w-0 flex-1';

        const title = document.createElement('p');
        title.className = 'font-semibold text-sm text-ink truncate font-display';
        title.textContent = sessionTitle(session);
        info.appendChild(title);

        const meta = document.createElement('p');
        meta.className = 'meta-line mt-0.5';
        const matkulLabel = (session.matkul || '').trim()
            ? session.matkul
            : 'Tanpa label';
        meta.textContent =
            matkulLabel +
            ' · ' +
            (session.data?.kuis?.length || session.jumlahSoal || 0) +
            ' soal · ' +
            formatSessionDate(session.createdAt);
        info.appendChild(meta);

        const actions = document.createElement('div');
        actions.className = 'flex items-center gap-2 shrink-0';

        const openBtn = document.createElement('button');
        openBtn.type = 'button';
        openBtn.className = 'btn-open';
        openBtn.textContent = 'Buka';
        openBtn.addEventListener('click', () => openHistorySession(session.id));

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'btn-del';
        delBtn.textContent = 'Hapus';
        delBtn.addEventListener('click', () => {
            if (!confirm('Hapus sesi ini dari perangkat?')) return;
            deleteSession(session.id);
            if (activeSessionId === session.id) {
                activeSessionId = null;
            }
            renderHistoryList();
        });

        actions.appendChild(openBtn);
        actions.appendChild(delBtn);
        li.appendChild(info);
        li.appendChild(actions);
        list.appendChild(li);
    });
}

function openHistorySession(id) {
    const session = getSession(id);
    if (!session) {
        showError('Sesi tidak ditemukan. Mungkin sudah dihapus.');
        renderHistoryList();
        return;
    }

    activeSessionId = session.id;
    const matkulInput = document.getElementById('matkulInput');
    if (matkulInput) matkulInput.value = session.matkul || '';

    document.getElementById('errorMsg')?.classList.add('hidden');
    document.getElementById('emptyState')?.classList.add('hidden');
    document.getElementById('loading')?.classList.add('hidden');

    const normalized = normalizeResultData(session.data);
    if (!normalized) {
        showError('Data riwayat rusak atau tidak dikenali.');
        return;
    }
    renderResult(normalized, { persist: false, sessionId: session.id });
    showHistorySaveMsg('Sesi dibuka dari riwayat perangkat.');

    document.getElementById('resultContainer')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
    });
}

function persistCurrentResult(data) {
    const materi = document.getElementById('materiInput')?.value || '';
    const matkul = document.getElementById('matkulInput')?.value || '';
    const jumlahSoal = parseInt(
        document.getElementById('jumlahSoal')?.value || String(data.kuis?.length || 0),
        10
    );

    const { session, error } = saveSession({
        matkul,
        materiPreview: previewFromMateri(materi),
        jumlahSoal,
        data: {
            rangkuman: data.rangkuman,
            rangkuman_struktur: data.rangkuman_struktur,
            kuis: data.kuis,
        },
    });

    if (error) {
        showHistorySaveMsg(error, true);
        return;
    }

    activeSessionId = session?.id || null;
    showHistorySaveMsg('Disimpan di riwayat perangkat ini.');
    renderHistoryList();
}

function renderResult(data, options = {}) {
    const { persist = false, sessionId = null } = options;
    const normalized = normalizeResultData(data);

    if (!normalized) {
        showError('Data hasil tidak valid.');
        return;
    }

    resultData = normalized;
    if (sessionId) activeSessionId = sessionId;

    document.getElementById('actionButtons').classList.remove('hidden');
    document.getElementById('emptyState')?.classList.add('hidden');
    const kuisList = document.getElementById('kuisList');

    renderRangkumanUI(normalized);
    kuisList.replaceChildren();

    quizState = {
        total: normalized.kuis.length,
        answered: 0,
        correct: 0,
        answeredKeys: new Set(),
        wrongItems: [],
    };
    updateProgressUI();
    updateReviewPanel();

    normalized.kuis.forEach((item, index) => {
        const quizDiv = document.createElement('div');
        quizDiv.className = 'quiz-card';
        quizDiv.dataset.questionIndex = String(index + 1);
        quizDiv.dataset.soal = item.soal;

        const header = document.createElement('div');
        header.className = 'flex flex-wrap items-start justify-between gap-2 mb-3';

        const soalP = document.createElement('p');
        soalP.className = 'font-semibold text-sm flex-1 min-w-0 text-ink';
        soalP.textContent = index + 1 + '. ' + item.soal;
        header.appendChild(soalP);

        const badges = document.createElement('div');
        badges.className = 'flex flex-wrap gap-1 shrink-0';

        const tingkat = item.tingkat || 'sedang';
        const badge = document.createElement('span');
        badge.className = TINGKAT_BADGE[tingkat] || TINGKAT_BADGE.sedang;
        badge.textContent = tingkat;
        badges.appendChild(badge);

        if (item.topik) {
            const topikBadge = document.createElement('span');
            topikBadge.className = 'badge-topik';
            topikBadge.textContent = item.topik;
            badges.appendChild(topikBadge);
        }

        header.appendChild(badges);
        quizDiv.appendChild(header);

        const opsiDiv = document.createElement('div');
        opsiDiv.className = 'space-y-2';

        for (const [key, value] of Object.entries(item.opsi || {})) {
            const optionBtn = document.createElement('button');
            optionBtn.type = 'button';
            optionBtn.className = 'quiz-option';
            optionBtn.dataset.jawaban = key;
            optionBtn.dataset.benar = item.jawaban_benar;
            optionBtn.dataset.penjelasan = item.penjelasan || '';
            optionBtn.addEventListener('click', function () {
                cekJawaban(this);
            });

            const span = document.createElement('span');
            span.className = 'font-bold mr-2 font-mono-meta';
            span.textContent = key + '.';
            optionBtn.appendChild(span);
            optionBtn.appendChild(document.createTextNode(' ' + value));
            opsiDiv.appendChild(optionBtn);
        }

        quizDiv.appendChild(opsiDiv);

        const responseDiv = document.createElement('div');
        responseDiv.className = 'hidden response-box';
        quizDiv.appendChild(responseDiv);

        kuisList.appendChild(quizDiv);
    });

    document.getElementById('resultContainer').classList.remove('hidden');

    if (persist) {
        persistCurrentResult(normalized);
    }
}

function cekJawaban(btn) {
    const container = btn.parentElement.parentElement;
    const responseBox = container.querySelector('.response-box');

    const buttons = container.querySelectorAll('button');
    buttons.forEach((b) => (b.disabled = true));

    const jawabanUser = btn.dataset.jawaban;
    const jawabanBenar = btn.dataset.benar;
    const penjelasan = btn.dataset.penjelasan;

    if (jawabanUser === jawabanBenar) {
        btn.classList.add('is-correct');
        responseBox.className = 'response-box response-ok';
        responseBox.textContent = 'Benar! ' + penjelasan;
    } else {
        btn.classList.add('is-wrong');
        responseBox.className = 'response-box response-bad';
        responseBox.textContent =
            'Kurang Tepat. Jawaban yang benar adalah ' + jawabanBenar + '. ' + penjelasan;
    }

    if (!quizState.answeredKeys.has(container)) {
        quizState.answeredKeys.add(container);
        quizState.answered++;
        if (jawabanUser === jawabanBenar) {
            quizState.correct++;
        } else {
            quizState.wrongItems.push({
                index: container.dataset.questionIndex || String(quizState.answered),
                soal: container.dataset.soal || '',
                jawabanUser,
                jawabanBenar,
                penjelasan: penjelasan || '',
            });
            updateReviewPanel();
        }
        updateProgressUI();
    }
}

function appendPdfSection(root, title, items) {
    if (!items || items.length === 0) return;
    const h = document.createElement('h3');
    h.style.cssText = 'color: #1e3a8a; margin-top: 14px; margin-bottom: 6px; font-size: 14px;';
    h.textContent = title;
    root.appendChild(h);
    const ul = document.createElement('ul');
    ul.style.cssText = 'line-height: 1.7; margin: 0; padding-left: 18px;';
    items.forEach((poin) => {
        const li = document.createElement('li');
        li.textContent = poin;
        ul.appendChild(li);
    });
    root.appendChild(ul);
}

function buildPdfRootElement(data) {
    const root = document.createElement('div');
    root.style.cssText = 'font-family: Arial, sans-serif; padding: 20px; color: #111;';

    const matkul =
        (document.getElementById('matkulInput')?.value || '').trim() || 'Tanpa label matkul';

    const h1 = document.createElement('h1');
    h1.style.cssText =
        'color: #2563eb; border-bottom: 2px solid #2563eb; padding-bottom: 10px; margin: 0 0 8px;';
    h1.textContent = 'Quizify — Rangkuman & Kuis';
    root.appendChild(h1);

    const meta = document.createElement('p');
    meta.style.cssText = 'color: #555; font-size: 12px; margin: 0 0 4px;';
    meta.textContent =
        'Matkul: ' +
        matkul +
        ' · ' +
        new Date().toLocaleString('id-ID') +
        ' · ' +
        (data.kuis?.length || 0) +
        ' soal';
    root.appendChild(meta);

    const skor =
        quizState.total > 0
            ? quizState.correct + '/' + quizState.total + ' benar (sesi ini)'
            : null;
    if (skor) {
        const skorP = document.createElement('p');
        skorP.style.cssText = 'color: #666; font-size: 12px; margin: 0 0 12px;';
        skorP.textContent = 'Skor terakhir di layar: ' + skor;
        root.appendChild(skorP);
    }

    const h2Summary = document.createElement('h2');
    h2Summary.style.cssText =
        'color: #1e40af; margin-top: 18px; border-top: 1px solid #e5e7eb; padding-top: 12px;';
    h2Summary.textContent = 'Rangkuman siap UTS';
    root.appendChild(h2Summary);

    const s = data.rangkuman_struktur;
    if (s && (s.inti?.length || s.istilah?.length || s.tips_ujian?.length)) {
        appendPdfSection(root, 'Inti materi', s.inti);
        appendPdfSection(root, 'Istilah kunci', s.istilah);
        appendPdfSection(root, 'Tips & jebakan ujian', s.tips_ujian);
    } else {
        appendPdfSection(root, 'Poin kunci', data.rangkuman || []);
    }

    const h2Quiz = document.createElement('h2');
    h2Quiz.style.cssText =
        'color: #1e40af; margin-top: 22px; border-top: 1px solid #e5e7eb; padding-top: 12px; page-break-before: always;';
    h2Quiz.textContent = 'Soal latihan';
    root.appendChild(h2Quiz);

    data.kuis.forEach((item, index) => {
        const block = document.createElement('div');
        block.style.cssText =
            'margin-bottom: 14px; padding: 10px; background: #f9fafb; border-radius: 8px; page-break-inside: avoid;';

        const q = document.createElement('p');
        q.style.cssText = 'font-weight: bold; margin: 0 0 6px;';
        const tingkat = item.tingkat ? ' [' + item.tingkat + ']' : '';
        const topik = item.topik ? ' — ' + item.topik : '';
        q.textContent = index + 1 + '. ' + item.soal + tingkat + topik;
        block.appendChild(q);

        Object.entries(item.opsi || {}).forEach(([key, value]) => {
            const opt = document.createElement('p');
            opt.style.cssText = 'margin: 2px 0 2px 14px;';
            opt.textContent = key + '. ' + value;
            block.appendChild(opt);
        });

        const ans = document.createElement('p');
        ans.style.cssText = 'color: #16a34a; margin-top: 6px;';
        ans.textContent = '✓ Jawaban: ' + item.jawaban_benar;
        block.appendChild(ans);

        const expl = document.createElement('p');
        expl.style.cssText = 'color: #666; font-size: 12px; margin: 2px 0 0;';
        expl.textContent = item.penjelasan || '';
        block.appendChild(expl);

        root.appendChild(block);
    });

    const hr = document.createElement('hr');
    hr.style.cssText = 'margin-top: 28px; border: 1px solid #e5e7eb;';
    root.appendChild(hr);

    const footer = document.createElement('p');
    footer.style.cssText = 'color: #999; font-size: 11px; text-align: center;';
    footer.textContent =
        'Dibuat dengan Quizify — ' + window.location.origin + ' · Hanya untuk belajar';
    root.appendChild(footer);

    return root;
}

async function downloadPDF() {
    if (!resultData) return;

    const html2pdfModule = await import('html2pdf.js');
    const html2pdf = html2pdfModule.default ?? html2pdfModule;

    const element = buildPdfRootElement(resultData);
    element.style.position = 'absolute';
    element.style.left = '-9999px';
    document.body.appendChild(element);

    const opt = {
        margin: [10, 10, 10, 10],
        filename: 'quizify-rangkuman.pdf',
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
    };

    try {
        await html2pdf().set(opt).from(element).save();
    } finally {
        document.body.removeChild(element);
    }
}

function printResult() {
    window.print();
}

function shareWhatsApp() {
    if (!resultData) return;

    const matkul =
        (document.getElementById('matkulInput')?.value || '').trim() || 'Materi kuliah';
    const inti = resultData.rangkuman_struktur?.inti?.length
        ? resultData.rangkuman_struktur.inti
        : resultData.rangkuman || [];
    const topPoints = inti.slice(0, 3);

    let text = '📚 *Quizify* — ' + matkul + '\n';
    if (quizState.total > 0 && quizState.answered > 0) {
        text +=
            'Skor latihan: *' +
            quizState.correct +
            '/' +
            quizState.total +
            '*\n';
    }
    text += '\n*Inti materi:*\n';
    topPoints.forEach((poin, i) => {
        const short =
            poin.length > 120 ? poin.slice(0, 117) + '…' : poin;
        text += i + 1 + '. ' + short + '\n';
    });
    text +=
        '\n\nBuat rangkuman + kuis dari materimu: ' + window.location.origin;

    // Keep URL short for mobile WA limits
    if (text.length > 1200) {
        text = text.slice(0, 1190) + '…\n' + window.location.origin;
    }

    window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank');
}

document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('generateBtn')?.addEventListener('click', generateBelajar);
    document.getElementById('btnDownloadPdf')?.addEventListener('click', downloadPDF);
    document.getElementById('btnPrint')?.addEventListener('click', printResult);
    document.getElementById('btnShareWa')?.addEventListener('click', shareWhatsApp);

    const materiInput = document.getElementById('materiInput');
    materiInput?.addEventListener('input', updateCharCounter);
    updateCharCounter();

    const pdfInput = document.getElementById('pdfInput');
    const btnPickPdf = document.getElementById('btnPickPdf');
    const dropzone = document.getElementById('pdfDropzone');

    btnPickPdf?.addEventListener('click', () => pdfInput?.click());
    pdfInput?.addEventListener('change', () => {
        const file = pdfInput.files?.[0];
        if (file) {
            handlePdfFile(file);
            pdfInput.value = '';
        }
    });

    if (dropzone) {
        ['dragenter', 'dragover'].forEach((evt) => {
            dropzone.addEventListener(evt, (e) => {
                e.preventDefault();
                e.stopPropagation();
                dropzone.classList.add('is-drag');
            });
        });
        ['dragleave', 'drop'].forEach((evt) => {
            dropzone.addEventListener(evt, (e) => {
                e.preventDefault();
                e.stopPropagation();
                dropzone.classList.remove('is-drag');
            });
        });
        dropzone.addEventListener('drop', (e) => {
            const file = e.dataTransfer?.files?.[0];
            if (file) handlePdfFile(file);
        });
    }

    document.querySelectorAll('[data-chips-for]').forEach((row) => {
        const selectId = row.getAttribute('data-chips-for');
        const select = selectId ? document.getElementById(selectId) : null;
        if (!select) return;

        const sync = () => {
            row.querySelectorAll('.chip').forEach((chip) => {
                chip.classList.toggle(
                    'is-selected',
                    chip.getAttribute('data-value') === select.value
                );
            });
        };

        row.querySelectorAll('.chip').forEach((chip) => {
            chip.addEventListener('click', () => {
                select.value = chip.getAttribute('data-value') || select.value;
                select.dispatchEvent(new Event('change', { bubbles: true }));
                sync();
            });
        });
        sync();
    });

    document.getElementById('btnClearHistory')?.addEventListener('click', () => {
        if (!confirm('Hapus semua riwayat di browser ini?')) return;
        clearAllSessions();
        activeSessionId = null;
        showHistorySaveMsg('Semua riwayat di perangkat ini dihapus.');
        renderHistoryList();
    });

    renderHistoryList();
});
