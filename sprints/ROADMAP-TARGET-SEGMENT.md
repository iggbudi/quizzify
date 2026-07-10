# Roadmap Sprint — Voice of Customer (Target Segment)

**Date**: 2026-07-10  
**Basis**: 10 keluhan ranking POV mahasiswa (Tier 1: persiapan ujian)  
**Sprint sebelumnya**: 1–4 security, 5 kuis, 6 export/share, 7 frontend CSP  
**Status**: Sprint 8–11 product ✅ · Sprint 12 visual (Study Desk Brutal) ✅

---

## Prinsip urutan

1. **Cepat percaya** dulu (landing + trust) → user mau coba.
2. **Materi nyata masuk** (counter, limit, upload) → job utama tidak macet.
3. **Hasil tidak hilang** (history lokal + matkul) → return rate.
4. **Hasil layak UTS** (depth rangkuman/soal + share lebih baik) → perceived value.

Login/auth server-side **belum** dipaksa di roadmap ini (sesuai positioning zero-friction). History fase 1 = **localStorage / perangkat**.

---

## Mapping 10 keluhan → Sprint

| # | Keluhan | Severity | Sprint |
|---|---------|----------|--------|
| 4 | Value prop & trust tidak kelihatan di UI | 🟠 High | **8** |
| 9 | Tidak beda jelas vs ChatGPT | 🟡 Medium | **8** |
| 10 | Privasi materi tidak dijelaskan | 🟡 Medium | **8** |
| 7 | Loading lama tanpa status + error bikin panik | 🟡 Medium | **8** (UX) |
| 3 | Limit 10k tanpa counter / multi-chunk | 🔴 Critical | **9** |
| 2 | Harus copy-paste, tidak upload PDF/foto | 🔴 Critical | **9** |
| 1 | Tidak ada history / hilang setelah tutup tab | 🔴 Critical | **10** |
| 6 | Tidak ada simpan per matkul / multi-sesi | 🟠 High | **10** |
| 5 | Rangkuman dangkal + soal generik | 🟠 High | **11** |
| 8 | Share/PDF “ada tapi biasa” | 🟡 Medium | **11** |

---

## Ringkasan Sprint

| Sprint | Nama | Fokus | Estimasi | Outcome persona |
|--------|------|-------|----------|-----------------|
| **8** ✅ | Trust & First Session UX | Landing, positioning, privasi, loading/error | Done 2026-07-10 | “Oh, ini buat belajar, aman dicoba” |
| **9** ✅ | Real Material Input | Counter, limit 10k, upload PDF (foto deferred) | Done 2026-07-10 | “PDF dosen langsung masuk” |
| **10** ✅ | Local Study Memory | History localStorage + label matkul | Done 2026-07-10 | “Besok buka lagi, masih ada” |
| **11** ✅ | UTS-Grade Output | Rangkuman terstruktur, tingkat soal, review salah, PDF/WA | Done 2026-07-10 | “Layak buat ngebut ujian + dikirim temen” |

```
Sprint 8 (Trust UX)
    └──► Sprint 9 (Input materi nyata)
              └──► Sprint 10 (History & matkul)
                        └──► Sprint 11 (Kualitas output & share)
```

Sprint 8 dan fondasi 9 (counter saja) bisa diparalel tipis; **upload** sebaiknya setelah counter/limit jelas.  
Sprint 10 mengasumsikan hasil generate sudah stabil.  
Sprint 11 menyentuh prompt AI + UI hasil — setelah history agar hasil bagus bisa disimpan.

---

## Di luar roadmap (backlog kemudian)

- Akun cloud sync / multi-device
- Bank soal dosen + export Google Form
- Mobile app native
- Premium / analytics
- OCR foto papan tulis (jika tidak masuk Sprint 9 fase foto)

---

## Cara eksekusi

Ikuti `AGENTS.md` SOP per sprint: Analisis → Rencana → Implementasi → QA → Docs.  
Dokumen awal tiap sprint ada di:

- `sprints/sprint-8/`
- `sprints/sprint-9/`
- `sprints/sprint-10/`
- `sprints/sprint-11/`
