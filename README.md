# Quizify

**AI study buddy untuk mahasiswa Indonesia** — ubah materi kuliah (paste teks atau PDF berteks) jadi **rangkuman siap UTS** + **soal latihan pilihan ganda**, tanpa daftar akun.

> Dari materi panjang → inti + istilah + tips jebakan + kuis ber-tingkat, dalam hitungan detik.

**Demo / production:** [https://quizify.socai.my.id](https://quizify.socai.my.id)  
**Repo:** [github.com/iggbudi/quizzify](https://github.com/iggbudi/quizzify)

---

## Kenapa ada app ini?

Mahasiswa sering kepepet ujian dengan modul/slide panjang. ChatGPT fleksibel tapi perlu prompt; Quizify **khusus satu job**: rangkum + bikin kuis, UI bahasa Indonesia, gratis, zero friction (tanpa login).

**Bukan** chat AI bebas, **bukan** LMS, **bukan** bank soal multi-user.

---

## Fitur

| Fitur | Keterangan |
|--------|------------|
| **Input materi** | Paste teks (min. 50, maks. 10.000 karakter) atau **upload PDF berteks** (client-side extract) |
| **Rangkuman UTS** | Struktur: *inti* · *istilah* · *tips & jebakan* |
| **Kuis** | 5 / 10 / 20 soal, opsi tingkat: campuran / mudah / sedang / sulit |
| **Cek jawaban** | Langsung + penjelasan; panel **Perlu diulang** untuk jawaban salah |
| **Riwayat lokal** | Tersimpan di browser (`localStorage`) — label matkul, buka ulang, hapus |
| **Export** | Download PDF, print, share WhatsApp (ringkas) |
| **Tanpa akun** | Tidak ada registrasi; riwayat **bukan** cloud |

---

## Stack

| Layer | Teknologi |
|--------|-----------|
| Backend | PHP 8.2+, Laravel 12 |
| Frontend | Vite 7, Tailwind CSS 4, vanilla JS modules |
| AI | `AIProviderService` — OpenAI-compatible (`openrouter` / Groq / Google) |
| PDF (upload) | `pdfjs-dist` (dynamic import, CSP-friendly) |
| PDF (download) | `html2pdf.js` (dynamic import, npm chunk) |
| Tes | PHPUnit · Playwright E2E |

**Desain visual:** *Study Desk Brutal* (anti–AI-slop) — lihat [`DESIGN.md`](./DESIGN.md).  
**Target segment:** [`ANALISIS-TARGET-SEGMENT.md`](./ANALISIS-TARGET-SEGMENT.md).

---

## Arsitektur singkat

```
Browser (quizify.js)
  ├─ paste / PDF extract (pdfExtract.js)
  ├─ POST /api/generate  (+ CSRF)
  ├─ render rangkuman + kuis
  ├─ local history (studyHistory.js)
  └─ PDF / print / WhatsApp

Laravel
  ├─ QuizifyController@generate
  │    validation · sanitasi · anti prompt-injection
  │    prompt UTS · normalize JSON AI
  └─ AIProviderService → chat/completions
```

### Routes

| Method | Path | Keterangan |
|--------|------|------------|
| `GET` | `/` | Halaman utama |
| `POST` | `/api/generate` | Generate rangkuman + kuis (`throttle:generate`, default 10/menit/IP) |

Tidak ada route login/register di aplikasi ini.

---

## Setup lokal

### Prasyarat

- PHP 8.2+
- Composer
- Node.js 20+ (disarankan) + npm
- SQLite (default) atau MySQL

### Langkah

```bash
git clone https://github.com/iggbudi/quizzify.git
cd quizzify

composer install
cp .env.example .env
php artisan key:generate

# Database (contoh SQLite)
# pastikan DB_CONNECTION=sqlite dan file database ada, atau set MySQL di .env
touch database/database.sqlite   # jika pakai sqlite
php artisan migrate

npm install
npm run build                    # production assets
# atau: npm run dev              # Vite HMR saat development

php artisan serve
```

Buka `http://127.0.0.1:8000` (atau port yang dipakai).

### Variabel AI (wajib untuk generate)

Salin dari `.env.example` dan isi key yang dipakai:

```env
AI_PROVIDER=openrouter

OPENROUTER_API_KEY=
OPENROUTER_BASE_URL=https://api.xiaomimimo.com/v1
OPENROUTER_MODEL=mimo-v2.5-pro

# Opsional fallback / provider lain:
# GOOGLE_API_KEY= ...
# GROQ_API_KEY= ...
```

| `AI_PROVIDER` | Env yang dipakai |
|---------------|------------------|
| `openrouter` | `OPENROUTER_*` (bisa mengarah ke endpoint OpenAI-compatible non–openrouter.ai) |
| `groq` | `GROQ_*` |
| `google` | `GOOGLE_*` |

Setelah ubah `.env`:

```bash
php artisan config:clear
```

**Jangan commit file `.env`.**

### Session / production HTTPS

Di production (HTTPS), set misalnya:

```env
APP_ENV=production
APP_DEBUG=false
SESSION_SECURE_COOKIE=true
SESSION_ENCRYPT=true
```

---

## API generate (ringkas)

`POST /api/generate`  
Headers: `Content-Type: application/json`, `Accept: application/json`, `X-CSRF-TOKEN: <meta csrf-token>`

```json
{
  "materi": "teks materi minimal 50 karakter ...",
  "jumlah_soal": 10,
  "tingkat_soal": "campuran"
}
```

`jumlah_soal`: `5` \| `10` \| `20`  
`tingkat_soal`: `campuran` \| `mudah` \| `sedang` \| `sulit`

Respons sukses (bentuk disederhanakan):

```json
{
  "success": true,
  "data": {
    "rangkuman": ["..."],
    "rangkuman_struktur": {
      "inti": ["..."],
      "istilah": ["..."],
      "tips_ujian": ["..."]
    },
    "kuis": [
      {
        "soal": "...",
        "opsi": { "A": "...", "B": "...", "C": "...", "D": "..." },
        "jawaban_benar": "B",
        "penjelasan": "...",
        "tingkat": "sedang",
        "topik": "..."
      }
    ]
  }
}
```

---

## Keamanan (ringkas)

Checklist lengkap: [`AGENTS.md`](./AGENTS.md).

Yang relevan di app:

- CSRF aktif (meta + header)
- Rate limit generate
- CSP: `script-src 'self'` (+ `worker-src 'self' blob:` untuk pdf.js)
- Validasi input ketat; sanitasi HTML; deteksi pola prompt injection
- Error detail di log server; pesan aman ke client
- Session/cookie hardening di production
- Dev packages hanya di `require-dev`

---

## Desain UI

Sistem visual **Study Desk Brutal** (Gen Z, anti template “AI slop”):

- Kertas hangat + tinta hitam + aksen lime  
- Hard shadow / border tegas  
- Font: Syne + IBM Plex (self-hosted via npm)  
- Chip untuk jumlah & tingkat soal; ikon SVG (bukan emoji di CTA)

Detail token & larangan: [`DESIGN.md`](./DESIGN.md).

---

## Testing

```bash
# Unit / feature PHP
php artisan test

# E2E (butuh app di baseURL Playwright, default http://127.0.0.1:8080)
php artisan serve --host=127.0.0.1 --port=8080
npx playwright test
```

Contoh suite E2E: keamanan Sprint 1–3, frontend CSP, trust UX, PDF input, history, output UTS, visual desk brutal.

---

## Struktur folder (penting)

```
app/
  Http/Controllers/QuizifyController.php
  Http/Middleware/ContentSecurityPolicy.php
  Services/AIProviderService.php
resources/
  js/quizify.js          # UI utama
  js/pdfExtract.js       # extract PDF
  js/studyHistory.js     # riwayat localStorage
  views/index.blade.php
  css/app.css            # Study Desk Brutal + Tailwind
sprints/                 # dokumentasi sprint 1–12
tests/e2e/               # Playwright
DESIGN.md
ANALISIS-TARGET-SEGMENT.md
AGENTS.md
```

---

## Roadmap yang sudah dikerjakan (ringkas)

| Sprint | Fokus |
|--------|--------|
| 1–4 | Security hardening + validasi |
| 5–6 | Jumlah soal, progress, export/share |
| 7 | Frontend modul + CSP (no inline/CDN script) |
| 8 | Trust UX & first session |
| 9 | Counter + upload PDF |
| 10 | Riwayat lokal + label matkul |
| 11 | Rangkuman UTS + tingkat soal + review salah |
| 12 | Visual Study Desk Brutal |

Detail: `sprints/ROADMAP-TARGET-SEGMENT.md`, `pov-user.md`, `engram.md`.

### Backlog (belum)

- Cloud history / multi-device  
- OCR PDF scan / foto papan  
- Multi-chunk otomatis materi > 10k karakter  
- Dark desk theme (toggle)

---

## Kontribusi

1. Fork / branch dari `main`  
2. Ikuti pola validasi Laravel + jangan commit secrets  
3. UI: hormati `DESIGN.md` (anti-slop)  
4. Frontend scripts hanya lewat Vite (`resources/js`), bukan inline besar di Blade  
5. Jalankan `php artisan test` dan suite Playwright yang relevan  

---

## Lisensi

Kode scaffold Laravel mengikuti lisensi MIT framework; sesuaikan lisensi proyek jika Anda mempublish turunan.

---

## Credits

Dibangun untuk skenario belajar mahasiswa Indonesia. AI backend mengikuti pola multi-provider yang selaras dengan proyek sibling (OpenAI-compatible chat completions).
