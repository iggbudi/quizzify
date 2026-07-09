# Pending Tasks — Manual Execution Required

**Date**: 2026-07-10  
**Status**: ⚠️ Requires Manual Action

---

## Task 1: Dependency Updates ✅ DONE

**Status**: Completed automatically

| Tool | Before | After | Status |
|------|--------|-------|--------|
| composer audit | 9 vulnerabilities | 0 vulnerabilities | ✅ Fixed |
| npm audit | 5 vulnerabilities | 0 vulnerabilities | ✅ Fixed |
| php artisan test | 2/2 pass | 2/2 pass | ✅ Verified |

---

## Task 2: MySQL Privileges ⚠️ MANUAL

**Status**: Requires MySQL root access

### Current State
```
GRANT ALL PRIVILEGES ON quizify.* TO 'quizify'@'localhost'
```

### Problem
`ALL PRIVILEGES` includes DROP, ALTER, CREATE, GRANT — terlalu banyak untuk app runtime.

### Solution

**Option A: Create New User (Recommended)**

1. Login ke MySQL sebagai root:
   ```bash
   sudo mysql -u root
   # atau
   mysql -u root -p
   ```

2. Jalankan script migrasi:
   ```bash
   mysql -u root -p < /var/www/quizify.socai.my.id/sprints/sprint-2/db-migration.sql
   ```

3. Update `.env`:
   ```
   DB_USERNAME=quizify_app
   DB_PASSWORD=StrongPassword123!@#
   ```

4. Verifikasi koneksi:
   ```bash
   php artisan tinker --execute="DB::connection()->getPdo(); echo 'OK';"
   ```

**Option B: Revoke Excess Privileges**

1. Login ke MySQL sebagai root:
   ```bash
   mysql -u root -p
   ```

2. Revoke excess privileges:
   ```sql
   REVOKE ALL PRIVILEGES ON quizify.* FROM 'quizify'@'localhost';
   GRANT SELECT, INSERT, UPDATE, DELETE ON quizify.* TO 'quizify'@'localhost';
   FLUSH PRIVILEGES;
   ```

3. Verifikasi:
   ```sql
   SHOW GRANTS FOR 'quizify'@'localhost';
   ```

---

## Task 3: DB Prefix ⏭️ OPTIONAL

**Status**: Optional (not required for security)

### Current State
- Config ready: `config/database.php` uses `env('DB_PREFIX', '')`
- Value empty: `DB_PREFIX=` in `.env`

### Decision
AGENTS.md says "jika diperlukan" — this is optional. Eloquent ORM handles table names safely.

### If Needed
1. Set `DB_PREFIX=qfy_` in `.env` BEFORE running migrations
2. Run migrations: `php artisan migrate:fresh`
3. Note: This will DELETE all existing data

---

## Verification Commands

After completing manual tasks:

```bash
# 1. Verify MySQL privileges
mysql -u quizify_app -p -e "SHOW GRANTS FOR CURRENT_USER;"

# 2. Verify app connection
php artisan tinker --execute="DB::connection()->getPdo(); echo 'OK';"

# 3. Verify all audits pass
composer audit
npm audit
php artisan test

# 4. Verify security scorecard
grep -c "\[x\]" AGENTS.md  # Should be 16+
```

---

## Summary

| Task | Status | Action Required |
|------|--------|-----------------|
| Dependency Updates | ✅ Done | None |
| MySQL Privileges | ⚠️ Manual | Run as MySQL root |
| DB Prefix | ⏭️ Optional | Only if needed |

**Next Step**: Login ke MySQL sebagai root dan jalankan Task 2.
