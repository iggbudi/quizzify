#Peraturan Keamanan Aplikasi
[x] Pastikan file .env memiliki APP_ENV=production dan APP_DEBUG=false di lingkungan production. ✅ Sprint 1
[x] Generate application key yang kuat menggunakan perintah `php artisan key:generate`. ✅ Sudah ada
[x] Setel konfigurasi SESSION_SECURE_COOKIE=true pada file .env jika aplikasi menggunakan HTTPS. ✅ Sprint 2
[x] Gunakan enkripsi cookie bawaan Laravel dengan memastikan penanganan session berjalan dengan aman di database. ✅ Sprint 1 (SESSION_ENCRYPT=true)
[x] Batasi hak akses (privileges) user database MySQL agar tidak menggunakan user 'root' untuk koneksi aplikasi. ✅ Manual (quizify_app)
[ ] Ubah prefix tabel database default jika diperlukan untuk mempersulit SQL injection terarah.
[x] Konfigurasikan SQL Strict Mode tetap aktif di config/database.php untuk mencegah anomali data. ✅ Sudah aktif (default)
[x] Implementasikan Rate Limiting (Throttle Middleware) pada semua route API dan route otentikasi (Login/Register). ✅ Sprint 1 (throttle:generate, 10/menit)
[x] Pastikan middleware 'ValidateCsrfToken' aktif secara global untuk semua request POST, PUT, PATCH, dan DELETE. ✅ Sudah aktif (default Laravel)
[x] Jalankan perintah `composer audit` secara berkala dalam pipeline CI/CD untuk mendeteksi kerentanan pada package PHP. ✅ Sprint 3 (CI/CD)
[x] Jalankan perintah `npm audit` atau `bun audit` secara berkala untuk mendeteksi kerentanan pada package frontend (Vite, Axios, Tailwind). ✅ Sprint 3 (CI/CD)
[x] Pastikan package development seperti Laravel Sail, PHPUnit, Mockery, FakerPHP, dan Collision hanya terinstall di 'require-dev' (bukan 'require' utama). ✅ Sudah benar
[x] Pastikan file laravel.log atau plugin Laravel Pail tidak dapat diakses secara publik melalui web server. ✅ Sprint 3 (.htaccess)
[x] Terapkan Content Security Policy (CSP) melalui header HTTP atau meta tag untuk mencegah Cross-Site Scripting (XSS). ✅ Sprint 1 (CSP middleware)
[x] Frontend script hanya dari bundle Vite (`resources/js/quizify.js`), tanpa inline script di Blade; PDF via dynamic import `html2pdf.js` (bukan CDN). ✅ Sprint 7
[x] Pastikan Axios dikonfigurasikan untuk mengirimkan header X-XSRF-TOKEN secara otomatis (fitur bawaan Laravel-Axios). ✅ Sudah dikonfigurasi
[x] Validasi semua input pengguna menggunakan Laravel Request Validation dengan aturan yang ketat (strict validation rules). ✅ Sudah ada (required|string|min:50)
[x] Gunakan Eloquent ORM atau Query Builder secara benar dan hindari penggunaan query mentah (DB::raw) tanpa binding parameter. ✅ Tidak ada DB::raw
[x] Lakukan hashing password pengguna menggunakan driver bawaan yang aman seperti Argon2id atau Bcrypt. ✅ Sudah benar (hashed cast)
[n/a] Batasi ukuran maksimal file upload di php.ini dan validasi MIME type serta ekstensi file secara ketat di Laravel. (Tidak ada fitur upload)
[ ] Bersihkan komponen cache dan queue secara berkala, serta pastikan payload queue yang tersimpan di database terenkripsi jika mengandung data sensitif.

---

# SOP Sprint Development

## Tahapan Sprint

Setiap sprint HARUS mengikuti 5 tahapan berikut secara berurutan:

### Tahap 1: Analisis
- **Tujuan**: Pahami masalah, identifikasi root cause, dan kumpulkan konteks teknis
- **Sub-agent**: Gunakan sub-agent dengan task analisis spesifik
- **Output**: Dokumen analisis (temuan, root cause, dampak)
- **Checklist**:
  - [ ] Identifikasi file yang terdampak
  - [ ] Analisis dependensi dan side effects
  - [ ] Dokumentasikan temuan dalam format terstruktur

### Tahap 2: Rencana
- **Tujuan**: Buat rencana implementasi detail dengan estimasi
- **Sub-agent**: Gunakan sub-agent untuk merancang solusi
- **Output**: Rencana implementasi (tasks, urutan, estimasi)
- **Checklist**:
  - [ ] Breakdown menjadi task kecil (max 30 menit per task)
  - [ ] Tentukan urutan eksekusi (dependencies)
  - [ ] Identifikasi risiko dan mitigasi

### Tahap 3: Implementasi
- **Tujuan**: Eksekusi rencana dengan coding
- **Sub-agent**: Gunakan sub-agent untuk implementasi per task
- **Output**: Code changes, commits
- **Checklist**:
  - [ ] Implementasi sesuai rencana
  - [ ] Code review (self-review sebelum commit)
  - [ ] Commit per task dengan message yang jelas

### Tahap 4: QA Test
- **Tujuan**: Validasi implementasi dengan testing
- **Sub-agent**: Gunakan sub-agent untuk E2E testing dengan Playwright
- **Output**: Test results, screenshots (jika ada failure)
- **Checklist**:
  - [ ] Tulis E2E test dengan Playwright untuk fitur baru
  - [ ] Jalankan test dan pastikan semua pass
  - [ ] Dokumentasikan test coverage

### Tahap 5: Update Docs
- **Tujuan**: Update dokumentasi sesuai perubahan
- **Sub-agent**: Gunakan sub-agent untuk update docs
- **Output**: Updated AGENTS.md, README, atau docs lainnya
- **Checklist**:
  - [ ] Update checklist keamanan di AGENTS.md (centang yang selesai)
  - [ ] Update README jika ada perubahan setup
  - [ ] Catat decision/learnings di Engram memory

---

## Format Penamaan Sprint

```
Sprint [N] — [Nama Sprint]
├── 1-Analisis.md
├── 2-Rencana.md
├── 3-Implementasi.md
├── 4-QA-Test.md
└── 5-Docs-Update.md
```

## Aturan Eksekusi

1. **Sequential**: Setiap tahap HARUS selesai sebelum tahap berikutnya dimulai
2. **Sub-agent per tahap**: Gunakan `subagent` tool untuk menjalankan task di setiap tahap
3. **Output tersimpan**: Simpan output setiap tahap di direktori sprint
4. **Review wajib**: Setelah implementasi, QA test HARUS dijalankan sebelum merge
5. **Memory capture**: Setiap sprint selesai, simpan learnings ke Engram

---

## Contoh Penggunaan Sub-agent

### Analisis
```
subagent({ agent: "analyst", task: "Analisis vulnerability XSS di QuizifyController.php. Identifikasi root cause, dampak, dan file yang terdampak." })
```

### Rencana
```
subagent({ agent: "planner", task: "Buat rencana implementasi untuk fix XSS. Breakdown menjadi task kecil dengan estimasi waktu." })
```

### Implementasi
```
subagent({ agent: "implementer", task: "Implementasi sanitasi output AI di QuizifyController.php menggunakan DOMPurify." })
```

### QA Test
```
subagent({ agent: "tester", task: "Tulis E2E test dengan Playwright untuk validasi XSS sanitization. Jalankan dan pastikan pass." })
```

### Update Docs
```
subagent({ agent: "documenter", task: "Update AGENTS.md checklist item XSS. Catat decision di Engram memory." })
```
