# Sprint 11 — Rencana: UTS-Grade Output & Share Polish

**Estimasi**: ~2–3 hari  
**Prioritas**: P1 value / viral  
**Depends**: Ideal setelah 9–10 agar hasil bagus + tersimpan + dibagikan

---

## Goals

1. Rangkuman terasa “siap review ujian” (struktur lebih kaya).
2. Soal punya variasi tingkat atau topik (minimal di prompt + tampilan).
3. Setelah kuis: ringkas “yang perlu diulang”.
4. PDF & WhatsApp lebih rapi dan berguna untuk temen sekelas.

---

## Tasks

### Output quality

| ID | Task | Estimasi |
|----|------|----------|
| T11.1 | Redesign prompt: section rangkuman (inti, istilah, tips jebakan) | 1j |
| T11.2 | Perluas schema JSON + defensive parse di controller | 1j |
| T11.3 | UI render rangkuman terstruktur (heading + bullets) | 45m |
| T11.4 | Opsi tingkat soal (campuran / mudah / sedang / sulit) di form | 45m |
| T11.5 | Prompt sebaran kesulitan + tag `tingkat` per soal (jika schema) | 45m |
| T11.6 | Panel “Review jawaban salah” setelah user jawab | 1j |

### Share & PDF polish

| ID | Task | Estimasi |
|----|------|----------|
| T11.7 | PDF: header Quizify, matkul, tanggal, page break rapi | 1j |
| T11.8 | WA share: template singkat + skor + ajakan link app (bukan wall of text) | 30m |
| T11.9 | E2E: struktur hasil visible; PDF button masih no CDN | 45m |
| T11.10 | Docs + update value prop di ANALISIS jika schema berubah | 20m |

---

## Acceptance criteria

- [ ] Respons AI (setelah parse) punya rangkuman multi-bagian **atau** fallback aman ke array datar.
- [ ] User melihat UI rangkuman lebih dari satu blok label.
- [ ] Minimal satu kontrol “gaya soal / tingkat” memengaruhi prompt.
- [ ] Soal salah bisa ditinjau ulang di UI.
- [ ] PDF memuat identitas sesi (judul/matkul/tanggal jika ada dari Sprint 10).
- [ ] Share WA ≤ panjang wajar (tidak gagal di mobile karena URL terlalu panjang — ringkas).

## Risiko

| Risiko | Mitigasi |
|--------|----------|
| Model tidak patuh schema baru | Parser toleran + log; fallback schema lama |
| Latency naik | Tetap timeout 60s; kurangi soal default jika perlu |
| WA URL length limit | Share ringkasan + link app, bukan full kuis |
