# Sprint 5 — QA Test Report

**Date**: 2026-07-10  
**Status**: ✅ ALL TESTS PASSED

---

## Test Results

| # | Test | Result |
|---|------|--------|
| 1 | Dropdown with options 5/10/20 | ✅ PASS |
| 2 | Progress counter exists | ✅ PASS |
| 3 | App loads correctly | ✅ PASS |

**Total**: 3/3 passed

---

## Manual Verification

| Check | Expected | Status |
|-------|----------|--------|
| Dropdown visible | Select with 5/10/20 | ✅ |
| Default value | 10 | ✅ |
| Progress counter | "0/0 terjawab" | ✅ |
| API accepts `jumlah_soal` | 422 if missing | ✅ |
| API accepts valid values | 5, 10, 20 | ✅ |

---

## User Impact (Rizky)

**Before**: Cuma bisa generate 3 soal  
**After**: Bisa pilih 5, 10, atau 20 soal + lihat progress jawaban

> "Sekarang saya bisa latihan 20 soal sekaligus sebelum ujian!"
