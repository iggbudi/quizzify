# Ringkasan Sesi — POV User & Evolusi Quizify

**Tanggal sesi:** 2026-07-10  
**Proyek:** Quizify (`https://quizify.socai.my.id`)  
**Dokumen ini:** rekam percakapan dari sudut pandang user / target segment, plus keputusan & hasil kerja yang mengikuti.

---

## 1. Konteks awal sesi

Sesi berlanjut dari pekerjaan teknis sebelumnya (Sprint 7 CSP/frontend, migrasi LLM selaras Eduguide, perbaikan error generate).

**Isu yang sempat muncul di awal alur terkait:**

| Gejala | Root cause | Perbaikan |
|--------|------------|-----------|
| Pesan generik *“Pastikan API Key valid…”* | Frontend `catch` menelan `res.message` | Tampilkan pesan server / status HTTP |
| *Assignment to constant variable* | `const quizState` di-reassign di `renderResult` | Ubah ke `let quizState` |
| Generate API sebenarnya OK | UI gagal render setelah sukses | Selesai bersama fix di atas |

Fokus sesi kemudian bergeser ke **produk & pengalaman target segment**, bukan hanya bug.

---

## 2. Target segment (baseline dokumen)

Dari `ANALISIS-TARGET-SEGMENT.md` dan diskusi:

- **Primary:** mahasiswa Indonesia 18–25, sering H-7 ujian, HP-first  
- **Persona:** Rizky (TI, ngebut materi panjang)  
- **Job:** materi panjang → intisari + latihan soal, cepat, gratis, tanpa login  
- **Kompetitor mental:** ChatGPT, Quizlet, Brainly, catatan WA grup  

---

## 3. POV #1 — 10 keluhan saat “melihat & memakai” app

User minta: *keluhan apa yang akan disampaikan target segment begitu melihat aplikasi ini?*

### Ranking keluhan (product/UX)

| # | Keluhan | Severity |
|---|---------|----------|
| 1 | Tidak ada history — hilang setelah tutup tab | 🔴 |
| 2 | Harus copy-paste; tidak upload PDF/foto | 🔴 |
| 3 | Limit 10k karakter tanpa counter / multi-chunk | 🔴 |
| 4 | Value prop & trust tidak kelihatan di UI | 🟠 |
| 5 | Rangkuman dangkal + soal generik | 🟠 |
| 6 | Tidak ada label matkul / multi-sesi | 🟠 |
| 7 | Loading lama + error bikin panik | 🟡 |
| 8 | Share/PDF “ada tapi biasa” | 🟡 |
| 9 | Tidak beda jelas vs ChatGPT | 🟡 |
| 10 | Privasi materi tidak dijelaskan | 🟡 |

**Voice of customer (satu kalimat):**  
> *Calculator belajar: cepet pas kepepet, tapi gak ada memori, gak terima file, hasilnya terlalu tipis buat beneran ngadepin ujian.*

### Keputusan user

- 10 keluhan **dijadikan beberapa sprint**  
- Dieksekusi berurutan mulai Sprint 8  

Roadmap: `sprints/ROADMAP-TARGET-SEGMENT.md`

---

## 4. Eksekusi sprint product (8–11)

### Sprint 8 — Trust & First Session UX ✅

Menjawab keluhan #4, #7, #9, #10.

- Hero value + 3 langkah pakai  
- Positioning: *bukan chat AI bebas*  
- Trust/privacy jujur (AI process, no server history)  
- Empty state contoh dummy  
- Loading bertahap  
- Error 419 / 422 / 429 / 5xx actionable  

### Sprint 9 — Real Material Input ✅

Menjawab #2, #3 (foto/OCR ditunda).

- Counter live 0/10.000 (warning 90%)  
- Max tetap **10.000** (latency AI)  
- Upload PDF client-side (`pdfjs-dist` + Vite chunk)  
- CSP: `worker-src 'self' blob:`  
- Scan/image-only PDF → pesan jelas  

### Sprint 10 — Local Study Memory ✅

Menjawab #1, #6.

- `localStorage` key `quizify.studySessions.v1`  
- Max 20 sesi FIFO  
- Label matkul opsional  
- Buka / hapus / hapus semua  
- Copy: *hanya di perangkat ini*  
- Render aman (`textContent`)  

### Sprint 11 — UTS-Grade Output & Share ✅

Menjawab #5, #8.

- Rangkuman terstruktur: **inti / istilah / tips_ujian**  
- Kontrol **tingkat soal** (campuran/mudah/sedang/sulit)  
- Badge tingkat + topik  
- Panel **Perlu diulang** (jawaban salah)  
- PDF + WA lebih rapi/ringkas  
- Backend `normalizeAiPayload` + fallback array datar  

**Status akhir product roadmap VoC:** Sprint 8–11 selesai.

---

## 5. POV #2 — Desain, warna, ikon, tombol (Gen Z)

User minta lihat app dari POV desain Gen Z (yang akan pakai).

### Temuan awal (audit UI lama)

- Vibe **portal kampus / form admin**: `blue-600` monokultur, card gray/white  
- Emoji di tombol (📄🖨️💬) terasa “parent app”  
- CTA formal *Buat Rangkuman & Kuis*  
- Native `<select>`, kurang mobile-native  
- Tidak dark-friendly; brand mark lemah  
- Berguna, tapi **tidak “worth share ke story”**

### Koreksi riset (user: cari internet + anti AI slop)

User menekankan:

1. Cari info di internet dulu  
2. Desain **tidak boleh AI slop**  
3. Harus **keluar zona aman / zona nyaman**  
4. Gabungkan dengan audit sebelumnya  

### Ringkasan riset eksternal (2025–26)

| Tema | Isi |
|------|-----|
| **AI slop** | Monokultur template: biru/indigo/purple gradient, Inter/Geist/Poppins, card soft shadow `rounded-2xl`, hero “Build the future”, glassmorphism |
| **Reaksi Gen Z** | Authenticity, neo-brutalism, texture/imperfection, technical mono, nostalgia terkendali, mobile-first |
| **Peringatan** | Arah “indigo soft SaaS + sparkles” justru **masuk slop** — itu zona nyaman AI/desainer, bukan jawaban Gen Z |

### Arah yang disepakati: **Study Desk Brutal**

- Personality: *tajam · jujur · agak bandel · fokus · malam-UTS · human-made*  
- Ink + kertas hangat + **satu accent lime**  
- Hard offset shadow, border tebal, radius kecil  
- Display berkarakter + body readable + mono meta  
- Ikon SVG stroke, **bukan emoji CTA**  
- Chip toggle, hierarki tombol  
- Bukan maximalism chaos, bukan glitch museum  

User: **“ok, kerjakan”** → implementasi Sprint 12.

---

## 6. Sprint 12 — Visual system ✅

| Token / elemen | Nilai |
|----------------|--------|
| Ink | `#0A0A0A` |
| Paper | `#F4F0E6` |
| Accent | `#C8F542` (lime) |
| Coral | `#FF4D3D` (salah / danger) |
| Shadow | `4px 4px 0 ink` |
| Font | Syne + IBM Plex Sans/Mono (`@fontsource`, self-hosted / CSP) |
| CTA | *Gas. Rangkum + bikin kuis* |
| Source of truth | `DESIGN.md` |

**File utama:** `resources/css/app.css`, `index.blade.php`, `quizify.js`, `tests/e2e/sprint-12-desk-brutal.spec.js`

**QA:** E2E Sprint 12 lulus; beberapa test lama diupdate (string CTA / class counter).

---

## 7. Alur keputusan user (timeline percakapan)

```
Bug generate / error message
    → Fix frontend error + const quizState
POV target segment (10 keluhan)
    → “buat jadi beberapa sprint”
    → “ya” × Sprint 8, 9, 10, 11 (eksekusi beruntun)
POV desain Gen Z (warna/ikon/tombol)
    → Riset internet + anti AI slop + keluar zona nyaman
    → Arah Study Desk Brutal
    → “ok, kerjakan” → Sprint 12
    → “tulis ringkasan… di pov-user.md” → dokumen ini
```

---

## 8. Artefak penting di repo

| Path | Isi |
|------|-----|
| `ANALISIS-TARGET-SEGMENT.md` | Segment, value prop, gap (diupdate seiring sprint) |
| `sprints/ROADMAP-TARGET-SEGMENT.md` | Mapping 10 keluhan → sprint |
| `sprints/sprint-8` … `sprint-12` | SOP Analisis→Docs |
| `DESIGN.md` | Sistem visual anti-slop |
| `app/Services/AIProviderService.php` | Multi-provider LLM (konteks pra-sesi / paralel) |
| `resources/js/quizify.js` | UI logic utama |
| `resources/js/pdfExtract.js` | Extract PDF |
| `resources/js/studyHistory.js` | History lokal |

---

## 9. Yang sudah “selesai” vs backlog

### Selesai di rentang sesi ini (product + visual)

- [x] 10 keluhan dipetakan ke sprint  
- [x] Trust UX, input PDF+counter, history lokal, output UTS, share polish  
- [x] Visual Gen Z anti-slop (Study Desk Brutal)  

### Masih backlog (disebut tapi belum dikerjakan)

- Cloud history / multi-device  
- OCR foto papan / scan PDF  
- Multi-chunk otomatis materi >10k  
- Dark desk theme penuh (token siap, mode toggle opsional)  
- `/login` & `xai-auth` (di luar app Laravel Quizify; sudah disepakati out of scope sebelumnya)  

---

## 10. Satu paragraf penutup (POV user)

User memulai dari masalah nyata (error generate), lalu menggeser lensa ke **siapa yang akan pakai**: mahasiswa Gen Z yang panik UTS. Dari situ lahir backlog yang berorientasi job-to-be-done (percaya → input materi nyata → ingat sesi → hasil layak ujian), kemudian **kritik desain** agar tidak cuma “berguna seperti portal kampus” dan tidak jatuh ke **AI slop** (template biru/ungu SaaS). Keputusan akhir visual: berani tapi terkontrol — meja belajar kasar, bukan calculator form dan bukan landing AI generik. Sesi ditutup dengan permintaan merekam seluruh percakapan ini di `pov-user.md` sebagai memori produk.

---

*Dokumen dihasilkan di akhir sesi atas permintaan user. Bukan pengganti git log; fokus sebagai narasi POV & keputusan.*
