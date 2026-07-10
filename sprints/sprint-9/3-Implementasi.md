# Sprint 9 — Implementasi

**Status**: ✅ Done (9a + 9b; 9c foto deferred)  
**Date**: 2026-07-10

## Keputusan

| Item | Keputusan |
|------|-----------|
| Max materi | **Tetap 10.000** (AI latency + throttle) + guidance potong bab |
| PDF extract | **Client `pdfjs-dist` via Vite** dynamic import (CSP-friendly) |
| PDF size | Maks **5 MB** |
| Foto/OCR | **Defer** (9c) |

## File

| File | Perubahan |
|------|-----------|
| `resources/js/pdfExtract.js` | `extractMateriFromPdfFile`, constants MIN/MAX |
| `resources/js/quizify.js` | Counter live, dropzone/PDF handlers |
| `resources/views/index.blade.php` | Dropzone, counter, maxlength, hints |
| `app/Http/Middleware/ContentSecurityPolicy.php` | `worker-src 'self' blob:` |
| `package.json` | `pdfjs-dist` |
| `tests/e2e/fixtures/sample-materi.pdf` | Fixture teks |
| `tests/e2e/sprint-9-material-input.spec.js` | E2E |

## Build chunks

- `pdf-*.js` (~432 KB) + `pdf.worker.min-*.mjs` — lazy on PDF upload
- App bundle remains separate
