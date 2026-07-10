# Sprint 9 — Rencana: Real Material Input

**Estimasi**: ~2–3 hari  
**Prioritas**: P0 job-to-be-done input

---

## Goals

1. User selalu tahu berapa karakter terpakai vs limit.
2. Materi panjang punya jalur jelas (potong terpandu atau chunk), tidak “error misterius”.
3. PDF modul/slide bisa di-upload dan jadi teks di form (fase 9b).

---

## Tasks

### Fase 9a — Counter & limit UX

| ID | Task | Estimasi |
|----|------|----------|
| T9.1 | Live character counter + warna warning di 90% | 30m |
| T9.2 | Samakan min/max UI dengan validasi backend (`min:50`, `max:10000`) | 20m |
| T9.3 | Pesan error 422 field-level (materi terlalu panjang/pendek) | 25m |
| T9.4 | Putuskan: naikkan max (mis. 15000) **atau** tetap 10k + copy “potong per bab” | 30m + test AI latency |
| T9.5 | (Opsional 9a) Multi-chunk v1: proses 2 bagian berurutan, tampil gabungan sederhana | 2–3j jika diambil |

### Fase 9b — PDF upload

| ID | Task | Estimasi |
|----|------|----------|
| T9.6 | UI dropzone / “Upload PDF” | 40m |
| T9.7 | Extract text (pdf.js via Vite **disarankan** agar selaras CSP `script-src 'self'`) | 2–3j |
| T9.8 | Isi textarea + counter; truncate/warn jika > max | 45m |
| T9.9 | Validasi MIME/size client + (jika server) server-side | 40m |
| T9.10 | E2E: counter visible; PDF fixture extract (atau unit mock) | 1j |
| T9.11 | Docs + catatan limit di ANALISIS-TARGET-SEGMENT | 20m |

### Fase 9c — Foto (opsional / defer)

| ID | Task | Estimasi |
|----|------|----------|
| T9.12 | Capture/upload image + OCR path | defer jika > estimasi sprint |

---

## Acceptance criteria

- [ ] Counter live terlihat saat mengetik/paste.
- [ ] Submit > max ditolak dengan pesan jelas **sebelum** atau dari API yang ditampilkan.
- [ ] User bisa upload PDF ≤ ukuran disepakati (mis. 5 MB), teks terisi (atau pesan “PDF scan/gambar tidak terbaca”).
- [ ] Tidak melanggar CSP Sprint 7 (tidak CDN script baru).
- [ ] Generate tetap lolos throttle & timeout wajar; jika limit dinaikkan, ukur latency.

## Risiko

| Risiko | Mitigasi |
|--------|----------|
| PDF scan (image-only) kosong | Deteksi text length rendah → pesan “pakai PDF berteks / OCR belakangan” |
| pdf.js bundle besar | Dynamic import seperti html2pdf |
| AI timeout materi panjang | Cap ketat + 9a guidance potong bab |
