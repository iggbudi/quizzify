# Engram Memory Summary — Quizify

**Generated:** 2026-07-10  
**Source:** Engram persistent memory (`mem_context` + project observations)  
**Project filter focus:** `quizify`  
**Engram stats (global instance):** ~187 sessions · ~224 observations · multi-project store  

Dokumen ini merangkum **apa yang Engram ingat** tentang Quizify — keputusan, bugfix, config, dan ringkasan sesi — agar bisa dibaca tanpa query tool.

---

## 1. Snapshot proyek di memori

| Aspek | Isi yang tersimpan |
|--------|-------------------|
| **App** | Quizify — AI study tool (rangkuman + kuis dari materi kuliah) |
| **Stack** | Laravel 12, Vite, Tailwind 4, Playwright E2E |
| **Deploy** | `/var/www/quizify.socai.my.id` · prod Apache |
| **Routes inti** | `GET /`, `POST /api/generate` (throttle) — **tanpa login app** |
| **SOP** | `AGENTS.md` 5 tahap sprint + checklist keamanan |
| **Komunikasi** | Preferensi user: bahasa Indonesia; jangan bocorkan secrets `.env` |

---

## 2. Timeline memori (kronologis ringkas)

### Fase keamanan & fondasi (Sprint 1–4) — ~2026-07-09

| Type | Judul (Engram) | Inti |
|------|----------------|------|
| decision | Sprint 1 — Critical Security Blockers | API key via config, CSRF, throttle, CSP middleware, error handling |
| decision | Sprint 2 — Production Hardening | `SESSION_SECURE_COOKIE`, generic client errors + server logs |
| decision | Sprint 3 — Defense in Depth | CI audit, DB prefix config, `.htaccess` log block, encrypted job base |
| decision | Sprint 4 — Testing & Validation | Scorecard ~96/100; pending MySQL privileges manual + DB prefix optional |

**Learned (Engram):** checklist harus bedakan automated vs manual; N/A ditandai eksplisit.

### Fase fitur belajar (Sprint 5–6)

| Type | Judul | Inti |
|------|-------|------|
| decision | Sprint 5 — Kuis Enhancement | Selector 5/10/20 soal, progress counter, timeout 60s |
| decision | Sprint 6 — Export & Share | PDF, print, WhatsApp share |

### Fase frontend integrity (Sprint 7)

| Type | Judul | Inti |
|------|-------|------|
| bugfix / decision | Sprint 7 — quizify.js and CSP | Pindah JS ke `resources/js/quizify.js`; PDF via `import('html2pdf.js')` npm chunk; **no CDN / no large inline script** (`script-src 'self'`) |

**Learned:** orphan JS di blade = SyntaxError; PDF DOM pakai `textContent` / `createElement`.

### Fase LLM (lintas sesi)

| Type | Judul | Inti |
|------|-------|------|
| decision | Quizify LLM aligned with Eduguide multi-provider | `AIProviderService` + `config/services.php` `ai`; env: `AI_PROVIDER=openrouter`, `OPENROUTER_BASE_URL=https://api.xiaomimimo.com/v1`, `OPENROUTER_MODEL=mimo-v2.5-pro` (nama env OPENROUTER_* untuk endpoint Xiaomi Mimo) |

**Learned:** curl non-Axios butuh `X-CSRF-TOKEN` dari meta; `X-XSRF-TOKEN` saja bisa 419.

### Fase bug generate (awal sesi 2026-07-10)

| Type | Judul | Inti |
|------|-------|------|
| bugfix | Fix misleading generic API Key error | `catch` kosong menampilkan teks “API Key valid…” — ganti surface `res.message` + map HTTP |
| bugfix | Fix Assignment to constant variable quizState | `const quizState` → `let` karena reassign di `renderResult` setelah API sukses |

### Fase VoC → Sprint 8–11

| Type | Judul | Inti |
|------|-------|------|
| decision | Roadmap Sprint 8–11 from target segment complaints | 10 keluhan → 4 sprint product |
| decision | Sprint 8 Trust UX | Hero, positioning, privacy, loading stages, error 419/422/429/5xx |
| decision | Sprint 9 PDF extract and char counter | Counter min50/max10k; pdfjs-dist Vite; `worker-src 'self' blob:`; foto/OCR defer |
| decision | Sprint 10 local study history | `localStorage` `quizify.studySessions.v1`, max 20 FIFO, matkul, textContent-safe |
| decision | Sprint 11 UTS output schema and review | Rangkuman inti/istilah/tips; tingkat_soal; review salah; normalize + fallback flat |

### Fase desain Gen Z anti-slop (Sprint 12)

| Type | Judul | Inti |
|------|-------|------|
| decision | Sprint 12 Study Desk Brutal visual system | `DESIGN.md`: ink/paper/lime, hard shadow, Syne + IBM Plex (fontsource), chips, SVG icons, CTA “Gas. Rangkum + bikin kuis” |
| session_summary | Study Desk Brutal | Self-host fonts for CSP; chips + hidden select; update E2E CTA string |

---

## 3. Keputusan arsitektur yang “sticky” (topic keys)

Engram menyimpan beberapa keputusan berulang / topic_key:

| topic_key / tema | Keputusan |
|------------------|-----------|
| `quizify-ai-provider` | Multi-provider; default openrouter/mimo-v2.5-pro selaras Eduguide |
| `quizify-roadmap-voc` | Urutan: trust → input → memory → output depth |
| `quizify-sprint-8` … `12` | Satu decision per sprint ship |
| Local-first history | **Tanpa wajib login**; cloud = backlog |
| CSP | `script-src 'self'`; worker blob untuk pdf.js; font self-hosted |
| Anti–AI slop | **Bukan** indigo/purple soft SaaS; **Study Desk Brutal** |

---

## 4. Ringkasan session_summary terakhir (Engram)

Beberapa `session_summary` terbaru di project quizify:

1. **Codebase + Sprint 7 + LLM migrate** — scope tanpa /login; smoke AI_OK / QUIZ_JSON_OK; prod CSRF header notes.  
2. **Sprint 8 Trust UX** — hero/privacy/loading/error; E2E hijau.  
3. **Sprint 9 Input** — counter + PDF extract; pdfjs worker CSP.  
4. **Sprint 10 History** — localStorage, XSS textContent.  
5. **Sprint 11 UTS output** — schema dual shape; WA redirect api.whatsapp.com.  
6. **Sprint 12 Desk Brutal** — visual anti-slop Gen Z.

---

## 5. Observasi di luar core app (noise / adjacent)

Engram juga mencatat (project quizify session list / recent):

- **pi-xai-oauth** — audit + install global v1.3.1 (Pi agent package, **bukan** auth Laravel Quizify).  
- User prompt `/login` & xai-auth → **out of scope** app routes (hanya `/` + generate).

Jangan dicampur dengan fitur login mahasiswa di Quizify.

---

## 6. Pending yang masih di memori

Dari Sprint 2/4 & roadmap:

| Item | Status di memory |
|------|------------------|
| MySQL privileges non-root / least privilege | Manual (`PENDING-TASKS.md`) |
| `DB_PREFIX` | Optional |
| OCR foto / multi-chunk >10k | Backlog product |
| Cloud history multi-device | Backlog (sengaja local-first dulu) |
| Dark desk theme toggle | Opsional setelah Sprint 12 tokens |

---

## 7. File “source of truth” yang sering disebut Engram

```
AGENTS.md
DESIGN.md
ANALISIS-TARGET-SEGMENT.md
sprints/ROADMAP-TARGET-SEGMENT.md
sprints/sprint-{1..12}/
app/Http/Controllers/QuizifyController.php
app/Services/AIProviderService.php
app/Http/Middleware/ContentSecurityPolicy.php
resources/js/quizify.js
resources/js/pdfExtract.js
resources/js/studyHistory.js
resources/views/index.blade.php
resources/css/app.css
tests/e2e/*.spec.js
pov-user.md          # ringkasan percakapan POV (file repo, bukan Engram)
engram.md            # file ini
```

---

## 8. Peta cepat: type observation Quizify

| Type | Contoh topik |
|------|----------------|
| **bugfix** | API Key generic message; `const quizState`; Sprint 7 orphan JS |
| **decision** | LLM provider; roadmap VoC; setiap sprint 8–12; security 1–6 |
| **config** | (adjacent) pi-xai-oauth install |
| **discovery** | Audit oauth package; CSP/pdf worker; WA host redirect |
| **session_summary** | Checkpoint per blok kerja |
| **architecture / pattern** | (implisit) local-first, Vite chunks, normalize AI JSON |

---

## 9. Satu paragraf “state of mind” Engram tentang Quizify

Quizify di Engram adalah **tool belajar zero-login** yang sudah melewati hardening keamanan (Sprint 1–4), fitur kuis/export (5–6), perbaikan frontend CSP (7), **LLM multi-provider selaras Eduguide**, lalu backlog **voice-of-customer mahasiswa** (Sprint 8–11: trust, PDF, history lokal, output UTS), dan akhirnya **identitas visual Gen Z anti–AI-slop** (Sprint 12 Study Desk Brutal). Memori menekankan: jangan bocorkan API keys; jaga CSP self; history di device dulu; schema AI toleran; UI error harus jujur; desain **bukan** template biru/ungu SaaS.

---

## 10. Cara refresh dokumen ini

```text
mem_context          → sesi + observasi terbaru
mem_search query=…   → filter topik
mem_get_observation  → detail penuh satu id
```

Lalu regenerate `engram.md` jika observasi baru material (sprint/bugfix/decision).

---

*Bukan dump mentah seluruh 224 observasi global — fokus project Quizify + sesi terkait 2026-07-09/10. Engram instance juga menyimpan project lain (eduguide-adjacent tools, portofolio, dll.) yang tidak dijabarkan di sini.*
