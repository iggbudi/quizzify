# Sprint 7 — Implementasi

**Date**: 2026-07-10  
**Status**: ✅ Complete

---

## Checklist implementasi

| Task | Status | Catatan |
|------|--------|---------|
| T7.1 Hapus orphan JS | ✅ | Seluruh inline script dihapus (termasuk orphan) |
| T7.2 `quizify.js` | ✅ | `resources/js/quizify.js` |
| T7.3 Blade tanpa `<script>` | ✅ | Tombol `type="button"` + id listeners |
| T7.4 Dynamic import html2pdf | ✅ | Chunk `html2pdf-*.js` dari Vite |
| T7.5 CSP review | ✅ | Tidak perlu ubah middleware |
| T7.6 Build + E2E | ✅ | `npm run build`, Playwright 5/5 |

---

## File diubah

| File | Perubahan |
|------|-----------|
| `resources/js/quizify.js` | **Baru** — UI lengkap |
| `resources/js/app.js` | `import './quizify'` |
| `resources/views/index.blade.php` | Hapus ~250 baris script; tombol id |
| `public/build/*` | Regenerated via Vite |

---

## Perintah deploy

```bash
npm run build
php artisan view:clear
```