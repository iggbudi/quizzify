# Sprint 7 — Analisis Frontend Integrity & CSP

**Date**: 2026-07-10  
**Nama Sprint**: Frontend Integrity & CSP Alignment  
**Status**: ✅ Complete (analisis)

---

## Latar belakang

Setelah eksplorasi codebase, dua masalah teknis teridentifikasi:

1. **Syntax error / kode duplikat** di `resources/views/index.blade.php`
2. **Ketidakselarasan CSP** dengan cara frontend saat ini di-load

Item (3) login/xai-auth **di luar scope** sprint ini.

---

## Finding 1: Orphan JavaScript (P0)

| Aspek | Detail |
|-------|--------|
| **File** | `resources/views/index.blade.php` (~baris 328–336) |
| **Gejala** | Potongan tubuh `cekJawaban` (update `quizState`) muncul **di luar** fungsi mana pun, setelah `shareWhatsApp()` |
| **Root cause** | Merge/copy-paste saat Sprint 6 (export/share) — duplikat sisa implementasi progress tracking |
| **Dampak** | Parser JS gagal → seluruh `<script>` inline tidak jalan → generate, kuis, PDF, share **mati** |
| **Dependensi** | Tidak ada file lain; compiled view di `storage/framework/views/` ikut ter-cache |

**Bukti struktur:**

```
shareWhatsApp() { ... }   // penutup fungsi OK
    quizState.answeredKeys.add(container);  // ← INVALID top-level
    ...
}  // ← brace orphan
```

---

## Finding 2: CSP vs inline script & CDN (P1)

| Aspek | Detail |
|-------|--------|
| **Middleware** | `app/Http/Middleware/ContentSecurityPolicy.php` |
| **Kebijakan saat ini** | `script-src 'self'` (tanpa `'unsafe-inline'`) |
| **Pelanggaran aktual** | (a) **~250 baris inline `<script>`** di blade; (b) **lazy-load** `html2pdf` dari `cdnjs.cloudflare.com` |

| Sumber script | CSP `script-src 'self'` |
|---------------|-------------------------|
| `@vite` → `public/build/assets/*.js` | ✅ |
| Inline `<script>` di blade | ❌ |
| CDN `html2pdf.bundle.min.js` | ❌ |

**Catatan:** Browser bisa tetap mengeksekusi inline jika CSP tidak ditegakkan ketat di semua layer, atau jika ada inkonsistensi header — tetapi **desain Sprint 1** mengasumsikan CSP ketat; perilaku production harus selaras dengan header.

**Root cause desain:** Sprint 6 memilih lazy CDN untuk ukuran bundle, sementara Sprint 1 menetapkan `script-src 'self'` tanpa nonce/hash.

---

## Finding 3: `html2pdf.js` di package.json tidak dipakai (P2)

| Aspek | Detail |
|-------|--------|
| **File** | `package.json` — `"html2pdf.js": "^0.14.0"` |
| **Runtime** | Blade masih load **0.10.2** dari CDN |
| **Dampak** | Versi drift, CSP tetap gagal, dependency npm menganggur |

---

## File terdampak

| File | Perubahan direncanakan |
|------|------------------------|
| `resources/views/index.blade.php` | Hapus inline script; hapus orphan; tombol pakai `id` / `data-action` |
| `resources/js/quizify.js` | **Baru** — logika UI (generate, render, kuis, PDF, share) |
| `resources/js/app.js` | `import './quizify'` |
| `app/Http/Middleware/ContentSecurityPolicy.php` | Verifikasi/tweak jika perlu (`connect-src` tetap `'self'` untuk `/api/generate`) |
| `tests/e2e/sprint-7-frontend-csp.spec.js` | **Baru** — regresi JS + CSP |
| `vite.config.js` | Opsional: chunk terpisah untuk dynamic import PDF |

---

## Risiko & mitigasi

| Risiko | Mitigasi |
|--------|----------|
| `onclick` di HTML putus setelah pindah ke modul | `DOMContentLoaded` + `addEventListener`, atau `window.quizify.*` eksplisit |
| Bundle besar karena html2pdf | `import('html2pdf.js')` hanya saat klik Download PDF |
| E2E Sprint 1 CSP test masih valid | Tetap assert `script-src 'self'`; tambah test “no inline script execution required” |
| View cache lama | `php artisan view:clear` setelah deploy |

---

## Kriteria selesai (acceptance)

- [ ] Tidak ada syntax error di konsol browser pada `/`
- [ ] Tidak ada inline `<script>` di `index.blade.php` (hanya `@vite`)
- [ ] PDF memakai **npm** `html2pdf.js` (dynamic import), **bukan** CDN
- [ ] Header CSP tetap memuat `script-src 'self'` tanpa menambah `'unsafe-inline'` untuk inline blade
- [ ] Fitur: generate, kuis, progress, PDF, print, WhatsApp tetap berfungsi
- [ ] E2E sprint-7 lulus; test keamanan Sprint 1 relevan tidak regresi

---

## Out of scope

- Login / auth Laravel
- xai-auth / pi-xai-oauth
- Perubahan backend `QuizifyController`