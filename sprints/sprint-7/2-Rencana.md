# Sprint 7 — Rencana Implementasi

**Date**: 2026-07-10  
**Estimasi total**: ~2 jam  
**Status**: 📋 Ready

---

## Dependency graph

```
T7.1 (Hapus orphan JS)
    └──► T7.2 (Ekstrak quizify.js)
              └──► T7.3 (Blade tanpa inline script)
                        └──► T7.4 (Dynamic import html2pdf npm)
                                  └──► T7.5 (Verifikasi CSP)
                                            └──► T7.6 (E2E + build)
```

---

## Task breakdown

| ID | Task | Prioritas | Estimasi | Depends |
|----|------|-----------|----------|---------|
| T7.1 | Hapus baris orphan 328–336 di blade | P0 | 5m | — |
| T7.2 | Buat `resources/js/quizify.js` | P0 | 45m | T7.1 |
| T7.3 | Refactor blade: event binding, no inline script | P0 | 20m | T7.2 |
| T7.4 | PDF via `import('html2pdf.js')` | P1 | 25m | T7.2 |
| T7.5 | Review/update CSP middleware | P1 | 15m | T7.3, T7.4 |
| T7.6 | `npm run build`, E2E, view:clear | P1 | 30m | T7.5 |

---

## T7.1: Hapus orphan JavaScript

**File:** `resources/views/index.blade.php`

**Aksi:** Hapus blok setelah penutup `shareWhatsApp()`:

```javascript
                quizState.answeredKeys.add(container);
                quizState.answered++;
                if (jawabanUser === jawabanBenar) {
                    quizState.correct++;
                }
                updateProgressUI();
            }
        }
```

**Verifikasi cepat:** Sisa file tidak boleh punya `}` tanpa pasangan fungsi di akhir script (sebelum T7.3, seluruh script akan dipindah).

---

## T7.2: Modul `resources/js/quizify.js`

**Isi (pindah dari blade):**

- State: `quizState`, `resultData`
- `updateProgressUI`, `generateBelajar`, `renderResult`, `cekJawaban`
- `downloadPDF`, `printResult`, `shareWhatsApp`
- **Init:** `document.addEventListener('DOMContentLoaded', () => { ... })`
  - `#generateBtn` → click → generate
  - `#actionButtons` delegated atau id per tombol:
    - `#btnDownloadPdf`, `#btnPrint`, `#btnShareWa`

**CSRF:** baca `meta[name="csrf-token"]` seperti sekarang.

**Export opsional:** tidak wajib; cukup side-effect pada load.

---

## T7.3: Blade tanpa inline script

**File:** `resources/views/index.blade.php`

1. Ganti `onclick="generateBelajar()"` → `id="generateBtn"` (sudah ada) — handler di JS.
2. Ganti `onclick="downloadPDF()"` dll. → `id="btnDownloadPdf"`, `id="btnPrint"`, `id="btnShareWa"`.
3. **Hapus seluruh** blok `<script>...</script>`.
4. Pertahankan `@vite(['resources/css/app.css', 'resources/js/app.js'])`.

**File:** `resources/js/app.js`

```javascript
import './bootstrap';
import './quizify';
```

---

## T7.4: html2pdf dari npm (CSP-friendly)

**Hapus:** `loadHtml2Pdf()` yang inject `<script src="cdnjs...">`.

**Ganti:**

```javascript
async function downloadPDF() {
    if (!resultData) return;
    const html2pdf = (await import('html2pdf.js')).default;
    // ... build element, html2pdf().set(opt).from(element).save()
}
```

**Catatan keamanan PDF:** HTML string untuk PDF masih dibangun dari data AI — pertahankan escape minimal (textContent ke DOM sementara, atau helper `escapeHtml` untuk string template PDF).

**Opsional refactor:** bangun DOM dengan `createElement` lalu pass ke html2pdf (hindari `innerHTML` dengan string mentah).

---

## T7.5: Content-Security-Policy

**File:** `app/Http/Middleware/ContentSecurityPolicy.php`

**Target (production):**

```php
"default-src 'self'",
"script-src 'self'",           // Vite chunks only
"style-src 'self' 'unsafe-inline'",  // Tailwind/vite — tetap seperti Sprint 1
"img-src 'self' data:",
"font-src 'self'",
"connect-src 'self'",          // fetch /api/generate
"frame-ancestors 'none'",
"base-uri 'self'",
"form-action 'self'",
```

**Jangan tambah:** `script-src 'unsafe-inline'` atau `cdnjs.cloudflare.com` kecuali ada kebutuhan baru yang didokumentasikan.

**Dev:** `npm run dev` memakai Vite HMR — hanya untuk lokal; production deploy pakai `npm run build`.

---

## T7.6: QA

1. `npm run build`
2. `php artisan view:clear`
3. Manual: `/` → generate → jawab 1 soal → PDF → print dialog → WhatsApp tab
4. DevTools Console: **0 errors**
5. Network: tidak ada request ke `cdnjs.cloudflare.com` saat PDF
6. Playwright: `tests/e2e/sprint-7-frontend-csp.spec.js`
7. Jalankan ulang subset `tests/e2e/security-sprint1.spec.js` (Test 1, 2)

---

## Urutan commit disarankan

1. `fix(sprint-7): remove orphan JS in index blade`
2. `refactor(sprint-7): move quiz UI to resources/js/quizify.js`
3. `fix(sprint-7): load html2pdf via vite dynamic import for CSP`
4. `test(sprint-7): add frontend CSP e2e`

---

## Rollback

- Revert commit refactor; orphan fix bisa tetap (aman sendiri).
- Jika PDF gagal di browser lama: fallback UX pesan “Gunakan Print” (sudah ada).