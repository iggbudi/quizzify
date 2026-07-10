# Sprint 8 — Implementasi

**Status**: ✅ Done  
**Date**: 2026-07-10

## Perubahan

| Task | File | Catatan |
|------|------|---------|
| T8.1 Hero + 3 langkah | `resources/views/index.blade.php` | Header value prop + grid 1–2–3 |
| T8.2 Positioning | sama | “Bukan chat AI bebas…” |
| T8.3 Trust/privacy | `#trustLine` + `<details>` | Jujur: AI process, no server history |
| T8.4 Empty sample | emptyState | Contoh rangkuman + 1 soal dummy |
| T8.5 Loading stages | `resources/js/quizify.js` | `LOADING_STAGES` + interval 4.5s |
| T8.6 Error UX | `quizify.js` | `mapHttpError` 419/422/429/5xx + client min/max |
| T8.7 Meta | blade title + description | SEO/share |
| Print CSS | `resources/css/app.css` | `.no-print` / header/footer |

## Build

- `npm run build` → `app-nVjeX0zo.js`, `app-DpRibXEV.css`
- `php artisan view:clear`
