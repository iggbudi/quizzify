# Sprint 11 — Analisis: UTS-Grade Output & Share Polish

**Date**: 2026-07-10  
**Status**: 📋 Planned  
**Keluhan tercakup**: #5 Rangkuman dangkal + soal generik, #8 Share/PDF biasa

---

## Masalah

Setelah input & history beres, perceived value tetap lemah jika:

- Rangkuman hanya 3–5 bullet datar.
- Soal terasa hafalan generik, tidak “kaya UTS”.
- PDF/WA terasa seadanya dibanding tools yang sudah dipakai mahasiswa.

## Root cause

| Area | Cause |
|------|--------|
| Prompt AI | Instruksi ringkas; tidak minta struktur (definisi, rumus, pitfalls), tingkat soal, sebaran topik |
| Schema JSON | `rangkuman: string[]` datar; kuis tanpa `tingkat` / `topik` |
| Post-kuis | Progress counter saja; tidak review soal salah |
| Share/PDF | Fungsional (Sprint 6/7) tapi layout & copy share minim |

## File terdampak

- `app/Http/Controllers/QuizifyController.php` — prompt + validasi struktur respons
- `resources/js/quizify.js` — render rangkuman terstruktur, filter tingkat, review salah
- `resources/views/index.blade.php` — opsi “mode ujian” / tingkat
- PDF builder di `downloadPDF()` / share text `shareWhatsApp()`
- Tests: unit/feature parse shape; E2E render

## Out of scope

- Essay grading otomatis penuh
- Bank soal multi-user
- Desain grafis PDF setara Canva
