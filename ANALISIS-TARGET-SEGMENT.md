# Analisis Aplikasi Quizify — Target Segment

**Date**: 2026-07-10  
**Analyst**: MiMo

---

## 1. Analisis Produk

### Fitur Utama
| Fitur | Deskripsi |
|-------|-----------|
| **Input Materi** | User copy-paste modul/slide presentasi kuliah |
| **Rangkuman AI** | AI membuat ringkasan 3-5 poin dari materi |
| **Kuis Otomatis** | AI membuat 3 soal pilihan ganda (4 opsi) |
| **Validasi Jawaban** | User bisa cek jawaban + penjelasan |

### Karakteristik Aplikasi
| Aspek | Detail |
|-------|--------|
| **Bahasa** | Indonesia |
| **UI/UX** | Simple, clean, mobile-responsive |
| **Autentikasi** | Tidak diperlukan (anonymous) |
| **Penyimpanan** | Tidak ada (stateless) |
| **AI Model** | `mimo-v2.5-pro` via OpenAI-compatible API (`AI_PROVIDER`, default selaras Eduguide) |
| **Biaya** | Gratis untuk user |

### Kekuatan
- ✅ Zero friction — tidak perlu daftar/login
- ✅ Instant value — hasil dalam hitungan detik
- ✅ Mobile-friendly — bisa diakses dari HP
- ✅ Bahasa Indonesia — sesuai target market
- ✅ Gratis — tidak ada biaya untuk user
- ✅ Value prop & trust di landing (Sprint 8) — hero, beda vs chat AI, privasi jujur
- ✅ Visual **Study Desk Brutal** anti–AI-slop (Sprint 12) — ink/paper/lime, hard shadow, Syne+Plex, chips, no emoji CTA
- ✅ Loading bertahap + error actionable (Sprint 8)
- ✅ Jumlah soal 5/10/20 + export PDF/Print/WA (Sprint 5–6)

### Keterbatasan
- ✅ Riwayat lokal di browser (Sprint 10) — belum cloud/multi-device
- ✅ Upload PDF berteks + counter karakter (Sprint 9); scan/foto murni belum OCR
- ⚠️ Limit materi tetap 10.000 karakter (potong per bab); multi-chunk otomatis belum
- ✅ Rangkuman terstruktur (inti/istilah/tips) + tingkat soal + review salah (Sprint 11)
- ⚠️ Tidak ada personalisasi cloud / multi-device
- ⚠️ Multi-chunk otomatis materi >10k belum

---

## 2. Target Segment Analysis

### Primary Segment: Mahasiswa Indonesia

| Demografi | Detail |
|-----------|--------|
| **Usia** | 18-25 tahun |
| **Status** | Mahasiswa aktif (S1/D3) |
| **Lokasi** | Indonesia (seluruh kota) |
| **Device** | Smartphone dominant, sesekali laptop |
| **Internet** | Stabil di kampus, variabel di kos/rumah |

### Psychographic Profile

| Aspek | Detail |
|-------|--------|
| **Motivasi** | Ingin lulus dengan nilai bagus, efisien waktu belajar |
| **Pain Points** | Materi kuliah banyak, waktu terbatas, bingung mulai dari mana |
| **Behavior** | Prokrastinasi, belajar dadakan sebelum ujian |
| **Tech Savvy** | Medium-high (melek teknologi, tapi bukan developer) |
| **Budget** | Terbatas (mahasiswa) |

### Situasi Penggunaan (Use Cases)

| Situasi | Frekuensi | Urgency |
|---------|-----------|---------|
| **Sebelum Ujian** | 2-4x per semester | 🔴 Tinggi |
| **Setelah Kuliah** | Setiap mata kuliah | 🟡 Sedang |
| **Mengerjakan Tugas** | Sesuai kebutuhan | 🟡 Sedang |
| **Review Mandiri** | Random | 🟢 Rendah |

---

## 3. Segment Prioritas

### Tier 1: Core Segment (80% fokus)

**Mahasiswa S1 yang sedang mempersiapkan ujian**

| Karakteristik | Detail |
|---------------|--------|
| **Motivasi** | Belajar efisien, lulus ujian |
| **Trigger** | Pengumuman ujian, H-7 ujian |
| **Behavior** | Copy-paste materi dari dosen, rangkum sendiri, bikin soal latihan |
| **Pain Point** | Terlalu banyak materi, tidak tahu mana yang penting |
| **Value Quizify** | Instant summary + soal latihan tanpa effort |

**Persona 1: Rizky (21 tahun)**
- Mahasiswa semester 5, jurusan Teknik Informatika
- Besok ada ujian Pemrograman Web, materi 100 halaman
- Copy-paste materi ke Quizify → dapat rangkuman + 3 soal
- Langsung paham poin-poin penting, bisa latihan soal

### Tier 2: Secondary Segment (15% fokus)

**Mahasiswa yang mengerjakan tugas/assignment**

| Karakteristik | Detail |
|---------------|--------|
| **Motivasi** | Memahami materi untuk tugas |
| **Trigger** | Dapat tugas dari dosen |
| **Behavior** | Baca referensi, perlu rangkuman cepat |
| **Pain Point** | Referensi terlalu panjang, perlu intisari |
| **Value Quizify** | Rangkuman cepat dari artikel/jurnal panjang |

### Tier 3: Tertiary Segment (5% fokus)

**Dosen/pengajar yang butuh bank soal cepat**

| Karakteristik | Detail |
|---------------|--------|
| **Motivasi** | Buat soal ujian/quiz |
| **Trigger** | Perlu soal untuk kuis mingguan |
| **Behavior** | Input materi, dapat inspirasi soal |
| **Pain Point** | Buat soal butuh waktu lama |
| **Value Quizify** | Inspirasi soal dalam hitungan detik |

---

## 4. Market Sizing

### Total Addressable Market (TAM)

| Metrik | Angka | Sumber |
|--------|-------|--------|
| Mahasiswa Indonesia | 9.1 juta | Kemendikbud 2024 |
| Smartphone penetration | 95% | - |
| Internet penetration | 78% | - |
| **TAM** | **~6.7 juta** | Mahasiswa dengan akses internet |

### Serviceable Addressable Market (SAM)

| Metrik | Angka | Asumsi |
|--------|-------|--------|
| Mahasiswa aktif | 6.7 juta | TAM |
| Yang butuh bantuan belajar | 60% | - |
| **SAM** | **~4 juta** | Target realistis |

### Serviceable Obtainable Market (SOM)

| Metrik | Angka | Asumsi |
|--------|-------|--------|
| SAM | 4 juta | - |
| Awareness (Year 1) | 1% | Organic + word of mouth |
| Conversion | 30% | - |
| **SOM** | **~12,000 user** | Year 1 target |

---

## 5. Competitive Landscape

| Kompetitor | Tipe | Kelebihan | Kekurangan |
|------------|------|-----------|------------|
| **ChatGPT** | General AI | Lebih fleksibel, banyak fitur | Tidak spesifik untuk studi, perlu prompt engineering |
| **Quizlet** | Flashcard | Sudah punya user base, fitur lengkap | Berbayar untuk fitur premium |
| **Brainly** | Q&A Platform | Komunitas besar, jawaban dari manusia | Tidak ada AI summary, iklan banyak |
| **Notion AI** | Note-taking | Terintegrasi dengan notes | Berbayar, kompleks |
| **Quizify** | Study Tool | Gratis, simple, spesifik untuk studi | Fitur terbatas, baru |

### Positioning Quizify

```
                    Kompleks
                       ↑
                       │
        Notion AI ─────┼───── ChatGPT
                       │
  Spesifik Studi ──────┼───── General Purpose
                       │
        Quizlet ───────┼───── Brainly
                       │
                       ↓
                    Simple
                       
        ★ Quizify (Simple + Spesifik Studi)
```

**Positioning**: Simple AI study tool khusus mahasiswa Indonesia

---

## 6. Value Proposition

### Core Value Proposition

> "Dari materi kuliah jadi rangkuman siap UTS (inti + istilah + tips) + soal ber-tingkat dalam hitungan detik"

### Value Proposition Canvas

**Customer Jobs (Yang ingin dilakukan user)**
- Memahami materi kuliah dengan cepat
- Mempersiapkan ujian secara efisien
- Mengukur pemahaman diri sendiri

**Pains (Hambatan yang dirasakan)**
- Materi terlalu banyak dan panjang
- Tidak tahu mana yang penting
- Tidak ada yang buatkan soal latihan
- Waktu belajar terbatas

**Gains (Keuntungan yang diharapkan)**
- Paham intisari materi tanpa baca semuanya
- Punya soal latihan instan
- Lebih percaya diri menghadapi ujian
- Hemat waktu belajar

**Quizify Solutions**
- ✅ AI summary otomatis (3-5 poin)
- ✅ Soal pilihan ganda otomatis (3 soal)
- ✅ Penjelasan jawaban
- ✅ Gratis & tanpa registrasi

---

## 7. Rekomendasi Strategi

### Short-term (0-3 bulan)

| Strategi | Action | Impact |
|----------|--------|--------|
| **Viral Loop** | Tambah tombol "Bagikan ke Teman" | 🟡 Medium |
| **WhatsApp Integration** | Share hasil ke grup kelas | 🔴 High |
| **Campus Ambassador** | Rekrut mahasiswa per kampus | 🔴 High |
| **SEO** | Optimasi untuk "rangkuman materi kuliah" | 🟡 Medium |

### Medium-term (3-6 bulan)

| Strategi | Action | Impact |
|----------|--------|--------|
| **History** | Simpan riwayat rangkuman user | 🟡 Medium |
| **More Questions** | Tambah jumlah soal (5-10 per materi) | 🔴 High |
| **Subject Tags** | Kategorisasi per mata kuliah | 🟡 Medium |
| **Export** | Download hasil sebagai PDF | 🟡 Medium |

### Long-term (6-12 bulan)

| Strategi | Action | Impact |
|----------|--------|--------|
| **Premium** | Fitur premium (unlimited, analytics) | 🔴 High |
| **API** | B2B untuk platform edukasi | 🟡 Medium |
| **Multi-language** | English version | 🟡 Medium |
| **Mobile App** | Android/iOS app | 🔴 High |

---

## 8. Key Metrics (KPI)

| Metric | Target (Year 1) | Measurement |
|--------|-----------------|-------------|
| **Monthly Active Users** | 5,000 | Unique users per bulan |
| **Session Duration** | > 2 menit | Rata-rata waktu per sesi |
| **Return Rate** | > 30% | User yang kembali dalam 7 hari |
| **NPS** | > 50 | Net Promoter Score |
| **Viral Coefficient** | > 1.0 | User baru per user existing |

---

## 9. Kesimpulan

### Target Segment Utama

> **Mahasiswa Indonesia (18-25 tahun) yang sedang mempersiapkan ujian dan butuh cara cepat memahami materi kuliah.**

### Mengapa Segment Ini Tepat

1. **Pain Point Jelas** — Materi kuliah banyak, waktu terbatas
2. **Trigger Kuat** — Ujian adalah deadline nyata
3. **Willingness to Use** — Mahasiswa terbuka dengan tools AI
4. **Network Effect** — Mahasiswa punya komunitas kelas yang kuat
5. **Market Size** — 9+ juta mahasiswa di Indonesia

### Positioning Statement

> Untuk **mahasiswa Indonesia** yang **butuh cara cepat memahami materi kuliah**,  
> **Quizify** adalah **AI study tool** yang **mengubah materi panjang jadi rangkuman + soal latihan dalam 30 detik**.  
> Tidak seperti **ChatGPT** yang umum, Quizify **spesifik dibuat untuk belajar**.

---

**Analyst**: MiMo  
**Date**: 2026-07-10  
**Version**: 1.0
