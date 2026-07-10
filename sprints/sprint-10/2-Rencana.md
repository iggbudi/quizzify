# Sprint 10 — Rencana: Local Study Memory

**Estimasi**: ~2 hari  
**Prioritas**: P0 retention  
**Depends**: Sprint 8 (trust copy “di perangkat”) ideal; Sprint 9 tidak wajib tapi bagus jika materi dari PDF ikut tersimpan ringkas

---

## Goals

1. Setelah generate sukses, sesi bisa dibuka lagi tanpa generate ulang.
2. User bisa label matkul / cari di riwayat.
3. User bisa hapus per item atau clear all.
4. Copy jujur: data lokal, bukan cloud.

---

## Tasks

| ID | Task | Estimasi |
|----|------|----------|
| T10.1 | Skema `StudySession` JSON + storage adapter (get/set/list/delete) | 45m |
| T10.2 | Auto-save setelah `renderResult` sukses | 30m |
| T10.3 | UI daftar riwayat (sidebar/modal): judul, matkul, tanggal, jumlah soal | 1.5j |
| T10.4 | Input label matkul (sebelum/sesudah generate) | 30m |
| T10.5 | Buka sesi → restore rangkuman + kuis + progress reset atau skor tersimpan | 1j |
| T10.6 | Hapus item + hapus semua + konfirmasi | 30m |
| T10.7 | Cap max sesi (FIFO) + handle quota exceeded | 30m |
| T10.8 | Trust copy di UI history (“hanya di browser ini”) | 15m |
| T10.9 | E2E: generate → reload → history muncul → buka sesi | 1j |
| T10.10 | Docs + update ANALISIS gap history | 20m |

---

## Acceptance criteria

- [ ] Reload halaman: ≥1 sesi terakhir masih bisa dibuka.
- [ ] Label matkul tampil di list (default “Tanpa label” jika kosong).
- [ ] Hapus berfungsi; clear all mengosongkan storage key terkait.
- [ ] Render restore aman (no HTML inject dari stored strings).
- [ ] Playwright Sprint 10 hijau; regression 7–8.

## Risiko

| Risiko | Mitigasi |
|--------|----------|
| localStorage penuh | Cap 20 sesi; simpan tanpa full materi jika perlu |
| User ganti device | Copy ekspektasi; cloud = backlog |
