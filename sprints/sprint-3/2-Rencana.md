# Sprint 3 — Rencana Implementasi

**Total Estimated Time**: ~1.75 hours

---

## Task Summary

| Task ID | Task Name | Priority | Estimate | Files |
|---------|-----------|----------|----------|-------|
| T3.1 | CI/CD Audit Pipeline | P1 | 30m | `.github/workflows/security-audit.yml` |
| T3.2 | Database Table Prefix | P1 | 45m | `config/database.php`, `.env` |
| T3.3 | Queue Payload Encryption | P2 | 15m | `app/Jobs/BaseEncryptedJob.php` |
| T3.4 | Log Hardening | P2 | 15m | `public/.htaccess` |

---

## Task T3.1: CI/CD Audit Pipeline

**File**: `.github/workflows/security-audit.yml` (new)

Create GitHub Actions workflow:
- **Trigger**: push to main, PR to main, weekly schedule
- **Jobs**: 
  - `composer audit` — PHP dependency vulnerability scan
  - `npm audit` — Frontend dependency vulnerability scan  
  - `php artisan test` — Run test suite

---

## Task T3.2: Database Table Prefix

**File**: `config/database.php`, `.env`

1. Add `DB_PREFIX=qfy_` to `.env`
2. Update all 5 connections in `config/database.php`:
   ```php
   'prefix' => env('DB_PREFIX', ''),
   ```

**Risk**: Existing tables require fresh migration

---

## Task T3.3: Queue Payload Encryption

**File**: `app/Jobs/BaseEncryptedJob.php` (new)

Create base job class:
```php
namespace App\Jobs;

use Illuminate\Contracts\Queue\ShouldBeEncrypted;
use Illuminate\Contracts\Queue\ShouldQueue;

abstract class BaseEncryptedJob implements ShouldQueue, ShouldBeEncrypted
{
    // Base class for encrypted queue jobs
}
```

---

## Task T3.4: Log Hardening

**File**: `public/.htaccess`

Add directive to block .log file access:
```apache
<FilesMatch "\.log$">
    <IfModule mod_authz_core.c>
        Require all denied
    </IfModule>
    <IfModule !mod_authz_core.c>
        Order allow,deny
        Deny from all
    </IfModule>
</FilesMatch>
```

---

## Verification

```bash
grep "DB_PREFIX" .env
grep "env('DB_PREFIX" config/database.php
cat .github/workflows/security-audit.yml
grep "FilesMatch" public/.htaccess
php artisan test
```
