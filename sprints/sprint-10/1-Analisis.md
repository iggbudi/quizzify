# Sprint 10 — Analisis: Local Study Memory

**Date**: 2026-07-10  
**Status**: 📋 Planned  
**Keluhan tercakup**: #1 History hilang, #6 Tidak ada matkul / multi-sesi

---

## Masalah

Belajar ujian = multi-hari. Quizify stateless: tutup tab = hilang. Tidak ada daftar sesi per mata kuliah → return rate rendah, viral “kirim hasil” lemah.

## Root cause

- Desain awal: zero login, zero DB persistence hasil.
- Tidak ada `localStorage` / IndexedDB layer di frontend.
- Tidak ada model “StudySession” di backend (opsional nanti).

## Keputusan produk (disarankan)

**Fase 10 = local-first, tanpa wajib registrasi:**

| Aspek | Pilihan |
|-------|---------|
| Storage | `localStorage` atau IndexedDB (lebih aman untuk payload besar) |
| Isi disimpan | materi (opsional ringkas), rangkuman, kuis, skor, timestamp, label matkul |
| Privasi copy | “Tersimpan di perangkat ini saja” |
| Cloud/login | Out of scope sprint ini |

## File terdampak

- `resources/js/quizify.js` atau modul baru `resources/js/history.js`
- `resources/views/index.blade.php` — panel “Riwayat” / drawer
- `resources/css/app.css`
- Tidak wajib migrasi DB jika local-only

## Side effects

- Kuota localStorage (~5MB) — batasi N sesi terakhir (mis. 20) atau kompres.
- Materi sensitif di device shared lab — tombol hapus semua + per item.
- XSS: data di-render dengan `textContent` (sudah pola Sprint 7), jangan `innerHTML`.

## Out of scope

- Sync multi-device, akun, shareable URL server-side (bisa backlog).
