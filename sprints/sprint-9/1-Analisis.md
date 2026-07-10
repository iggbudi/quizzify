# Sprint 9 — Analisis: Real Material Input

**Date**: 2026-07-10  
**Status**: 📋 Planned  
**Keluhan tercakup**: #3 Limit 10k + counter/chunk, #2 Upload PDF/foto

---

## Masalah

Materi kuliah nyata = PDF modul, slide, foto papan. Quizify hanya textarea + **max 10.000** karakter tanpa counter. Persona harus potong manual → drop-off.

## Root cause

| Gejala | Cause |
|--------|--------|
| Tidak tahu limit | UI tidak expose `max:10000` / sisa karakter |
| Materi kepotong diam-diam | `Str::limit` + validasi max; user tidak diingatkan pre-submit |
| Harus copy-paste | Tidak ada pipeline file → text |
| Foto tidak bisa | Tidak ada OCR / client extract |

## File / area terdampak

- `resources/views/index.blade.php` — counter, dropzone, hint
- `resources/js/quizify.js` — counter live, chunk UI, file pick
- `app/Http/Controllers/QuizifyController.php` — validasi, mungkin endpoint extract / naik limit terukur
- `composer.json` / package — PDF text extract (server) **atau** client-side pdf.js
- Rate limit / timeout — materi lebih panjang = AI lebih berat
- CSP — blob/worker untuk pdf.js jika client-side

## Opsi teknis (keputusan di implementasi)

**A. Counter + soft multi-chunk (tanpa upload dulu)**  
- Counter 0/10000  
- Tombol “proses per bagian” / antri 2–3 chunk → gabung rangkuman (kompleks) **atau** tolak + saran potong  

**B. Upload PDF → extract text**  
- Client `pdfjs-dist` (CSP-friendly self-host via Vite) **atau** server library  
- Isi textarea otomatis + counter  

**C. Foto/OCR**  
- Lebih berat (API OCR / Tesseract); bisa fase 9b

## Rekomendasi fase

1. **9a (wajib):** counter + validasi UX + opsi naik limit hati-hati (mis. 15–20k) atau multi-paste guidance  
2. **9b (inti):** upload PDF → text ke textarea  
3. **9c (opsional sprint ini):** foto/OCR atau tunda Sprint belakangan  

## Out of scope

- History (Sprint 10)
- Ubah kualitas soal (Sprint 11)
