# Sprint 5 — Rencana Implementasi

**Total Estimated Time**: ~2 hours

---

## Task Summary

| Task ID | Task Name | Priority | Estimate | Dependencies |
|---------|-----------|----------|----------|--------------|
| T5.1 | Backend: Accept `jumlah_soal` param | P0 | 10m | — |
| T5.2 | Backend: Build dynamic prompt | P0 | 10m | T5.1 |
| T5.3 | Backend: Timeout 60s | P0 | 5m | T5.2 |
| T5.4 | Frontend: Add dropdown selector | P0 | 15m | — |
| T5.5 | Frontend: Send `jumlah_soal` in request | P0 | 5m | T5.4 |
| T5.6 | Frontend: Add progress counter UI | P1 | 15m | — |
| T5.7 | Frontend: Init quiz state | P1 | 10m | T5.6 |
| T5.8 | Frontend: Update cekJawaban | P1 | 15m | T5.7 |
| T5.9 | Playwright E2E tests | P0 | 30m | T5.1-T5.8 |
| T5.10 | QA verification | P0 | 15m | T5.9 |

---

## Execution Order

```
T5.1 ──► T5.2 ──► T5.3    (backend)
                    │
T5.4 ──► T5.5    (frontend dropdown)
                    │
T5.6 ──► T5.7 ──► T5.8    (frontend progress)
                    │
                    ▼
                 T5.9 ──► T5.10  (tests + QA)
```

---

## Changes

### Controller (`QuizifyController.php`)
1. Validasi: `'jumlah_soal' => 'required|integer|in:5,10,20'`
2. Prompt: `dan {$jumlahSoal} soal pilihan ganda`
3. Timeout: `Http::timeout(60)`

### Blade (`index.blade.php`)
1. Dropdown: `<select id="jumlahSoal">` (5, 10, 20)
2. Request: `jumlah_soal` in fetch body
3. Progress: `<span id="progressCounter">`
4. State: `quizState` object + `updateProgressUI()`
5. cekJawaban: increment counters

---

## Verification

```bash
npx playwright test tests/e2e/sprint5-kuis-enhancement.spec.js
```
