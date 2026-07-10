# Sprint 11 — Implementasi

**Status**: ✅ Done  
**Date**: 2026-07-10

## Backend

- Prompt UTS: rangkuman `inti` / `istilah` / `tips_ujian` + kuis dengan `tingkat` & `topik`
- Validasi `tingkat_soal`: campuran|mudah|sedang|sulit
- `normalizeAiPayload()` — fallback flat `rangkuman[]` + schema baru

## Frontend

- Select tingkat soal
- Render rangkuman terstruktur (3 blok)
- Badge tingkat + topik per soal
- Panel **Perlu diulang** (jawaban salah)
- PDF: matkul, tanggal, section, page-break kuis
- WA: ringkas (matkul + max 3 inti + link)

## File

- `app/Http/Controllers/QuizifyController.php`
- `resources/js/quizify.js`
- `resources/views/index.blade.php`
- `tests/Unit/QuizifyPayloadNormalizeTest.php`
- `tests/e2e/sprint-11-uts-output.spec.js`
