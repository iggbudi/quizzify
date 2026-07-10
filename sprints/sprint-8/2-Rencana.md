# Sprint 8 — Rencana: Trust & First Session UX

**Estimasi**: ~1.5–2 hari kerja  
**Prioritas**: P0 (pintu masuk semua sprint berikutnya)

---

## Goals

1. User paham value dalam 5 detik.
2. User paham beda vs chat AI umum.
3. User tahu materi diproses untuk generate, tidak jadi “akun belajar permanen” (sesuai model stateless saat ini).
4. Loading & error terasa terkendali, bukan “app rusak”.

---

## Tasks

| ID | Task | Estimasi | Depends |
|----|------|----------|---------|
| T8.1 | Hero value + 3 langkah “cara pakai” di atas/fold form | 45m | — |
| T8.2 | Positioning strip: “Khusus rangkuman + kuis, bukan chat bebas” | 20m | T8.1 |
| T8.3 | Trust/privacy one-liner + link/expand singkat | 25m | — |
| T8.4 | Empty state kanan: contoh 2 bullet rangkuman + 1 soal dummy (static) | 40m | T8.1 |
| T8.5 | Loading stages (baca materi → susun rangkuman → buat soal) | 30m | — |
| T8.6 | Error UX: 422 validasi, 429 throttle, 419 CSRF, 500 AI, network | 40m | — |
| T8.7 | Meta description + title lebih jelas (SEO/share preview) | 15m | — |
| T8.8 | E2E Playwright: landing copy visible, error path mock optional | 45m | T8.1–T8.6 |
| T8.9 | Docs: update ANALISIS-TARGET-SEGMENT gap “UI value”, AGENTS jika perlu | 20m | T8.8 |

---

## Acceptance criteria

- [ ] Di atas fold (desktop + mobile): ada kalimat value setara *ringkas + kuis dari materi kuliah*.
- [ ] Ada pernyataan beda vs AI chat umum (1 kalimat).
- [ ] Ada pernyataan privasi/pemrosesan materi (jujur: dikirim ke AI provider untuk generate; tidak ada akun history server — sesuaikan copy dengan fakta produk).
- [ ] Loading menampilkan ≥2 tahap teks berganti atau bertahap.
- [ ] Error 429/validasi menampilkan pesan actionable (bukan “API Key”).
- [ ] Playwright Sprint 8 hijau; Sprint 7 regression tetap hijau.

## Risiko

| Risiko | Mitigasi |
|--------|----------|
| Copy privasi berlebihan menakutkan user | Bahasa sederhana, 1–2 baris |
| Hero memakan space mobile | Collapsible / ringkas di `sm` |
