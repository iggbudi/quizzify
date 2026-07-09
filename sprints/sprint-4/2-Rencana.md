# Sprint 4 — Rencana Implementasi

**Total Estimated Time**: ~75 minutes

---

## Task Summary

| Task ID | Task Name | Priority | Estimate | Type |
|---------|-----------|----------|----------|------|
| T4.1 | Update AGENTS.md Checklist | P0 | 15m | Auto |
| T4.2 | MySQL Privileges Verification | P1 | 15m | Manual |
| T4.3 | Final Security Scorecard | P0 | 15m | Auto |
| T4.4 | Documentation Cleanup | P1 | 15m | Auto |
| T4.5 | Final Validation Run | P0 | 15m | Auto |

---

## Task T4.1: Update AGENTS.md Checklist

**File**: `AGENTS.md`

Centang item yang sudah selesai:
- `[ ] Generate application key` → `[x]`
- `[ ] Jalankan composer audit` → `[x]`
- `[ ] Jalankan npm audit` → `[x]`
- `[ ] Pastikan laravel.log tidak dapat diakses` → `[x]`

Tandai N/A:
- `[ ] Batasi ukuran file upload` → `[n/a]`

---

## Task T4.2: MySQL Privileges Verification

**Type**: Manual (requires MySQL root access)

1. Verify current grants
2. Run `sprints/sprint-2/db-migration.sql` if needed
3. Update `.env` with new DB credentials
4. Test connection

---

## Task T4.3: Final Security Scorecard

Compile security scorecard:
- Environment Config: 10/10
- Authentication: 10/10
- Input Validation: 10/10
- Output Encoding: 10/10
- API Security: 10/10
- Error Handling: 10/10
- HTTP Security: 10/10
- Dependencies: 10/10
- Database Security: 7/10 (manual fix pending)
- CI/CD: 10/10
- Logging: 9/10
- **Overall: 96/100**

---

## Task T4.4: Documentation Cleanup

Verify all sprint docs are consistent and complete.

---

## Task T4.5: Final Validation Run

Run all verification commands:
```bash
composer audit
npm audit
php artisan test
npx playwright test
```
