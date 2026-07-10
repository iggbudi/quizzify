# Sprint 8 — Analisis: Trust & First Session UX

**Date**: 2026-07-10  
**Status**: 📋 Planned  
**Keluhan tercakup**: #4 Value prop UI, #9 vs ChatGPT, #10 Privasi, #7 Loading/error UX

---

## Masalah

Target segment (mahasiswa H-7 ujian) membuka `https://quizify.socai.my.id` dan dalam ~10 detik:

1. Tidak paham **value** (“100 halaman → ringkas + kuis”).
2. Tidak paham **beda** dengan ChatGPT.
3. Ragu **privasi** materi dosen.
4. Saat generate: loading generik + error yang bikin panik / tidak actionable.

## Root cause (produk)

| Gejala | Cause teknis/UX |
|--------|-----------------|
| Landing sepi | `index.blade.php` hanya form + empty state; tidak ada hero/contoh/hasil |
| Positioning lemah | Badge “AI Study Buddy” generik |
| Trust gap | Tidak ada copy privasi / “materi tidak disimpan di akun” |
| Panic on wait/error | Loading 1 string; error pernah generik (sebagian sudah diperbaiki di quizify.js) |

## File terdampak (rencana)

- `resources/views/index.blade.php` — hero, trust strip, footer privasi, empty state
- `resources/css/app.css` — spacing hero / mobile
- `resources/js/quizify.js` — loading stages, mapping error HTTP (422/429/500/419)
- Opsional: `public/` favicon/meta description (SEO ringan)

## Dampak jika tidak dikerjakan

- Bounce tinggi meski backend AI sudah bagus.
- Sprint input/history sia-sia jika user tidak percaya untuk paste materi.

## Out of scope Sprint 8

- Upload file, history, ubah prompt AI depth, redesign total brand.
