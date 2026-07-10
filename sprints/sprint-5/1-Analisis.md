# Sprint 5 — Analisis Kuis Enhancement

**Date**: 2026-07-10  
**User Persona**: Rizky (mahasiswa)  
**Status**: ✅ Complete

---

## Temuan

| # | Masalah | File | Line | Severity |
|---|---------|------|------|----------|
| 1 | Jumlah soal hardcoded (3) | QuizifyController.php | 58 | Critical |
| 2 | Tidak ada selector jumlah soal | index.blade.php | 29-33 | Critical |
| 3 | Tidak ada progress tracking | index.blade.php | 156-178 | High |

---

## Problem 1: Jumlah Soal Hardcoded

**File**: `QuizifyController.php`, line 58

```php
$prompt = "... buatkan ringkasan singkat (3-5 poin) dan 3 soal pilihan ganda.";
```

- Angka `3` hardcoded dalam prompt
- Tidak ada parameter dari request

**Fix**: Tambah parameter `jumlah_soal` ke validasi dan prompt

---

## Problem 2: Tidak Ada Selector

**File**: `index.blade.php`, lines 29-33

- UI langsung ke button, tidak ada pilihan jumlah soal
- User tidak bisa kontrol berapa soal yang diinginkan

**Fix**: Tambah `<select>` dropdown sebelum button

---

## Problem 3: Tidak Ada Progress Tracking

**File**: `index.blade.php`, lines 156-178

- `cekJawaban()` hanya tampilkan benar/salah per soal
- Tidak ada counter total, answered, correct

**Fix**: Tambah `quizState` object dan `updateProgressUI()` function

---

## Perubahan yang Diperlukan

### Controller
1. Tambah validasi: `'jumlah_soal' => 'required|integer|in:5,10,20'`
2. Update prompt: `dan {$jumlahSoal} soal pilihan ganda`

### Blade
1. Tambah `<select id="jumlahSoal">` sebelum button
2. Tambah `<span id="progressCounter">` di header quiz
3. Update `generateBelajar()` untuk kirim `jumlah_soal`
4. Update `renderResult()` untuk inisialisasi `quizState`
5. Update `cekJawaban()` untuk update counter

---

## Risiko

| Risk | Mitigation |
|------|------------|
| AI timeout untuk 20 soal | Tambah timeout 60s di HTTP client |
| Response JSON inconsistent | Validasi `kuis.length` sesuai `jumlah_soal` |
