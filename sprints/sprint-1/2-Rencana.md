# Sprint 1 — Rencana Implementasi

**Total Estimated Time**: ~2 hours

---

## Execution Order

```
T1 (API Key) ──► T2 (XSS Fix) ──► T3 (SSL Bypass)
     │                                      │
     └──► T4 (Env Hardening)               │
                    │                        │
                    └───────────────────────►├──► T5 (Rate Limiting)
                                             │
                                             └──► T6 (CSP Headers)
                                                      │
                                                      ▼
                                              T7 (Dependency Updates)
```

---

## Task Summary

| Task | Priority | Estimate | Dependencies | Files |
|------|----------|----------|--------------|-------|
| T1: API Key fix | P0 | 15m | — | `config/services.php`, `QuizifyController.php` |
| T2: XSS fix | P0 | 30m | T1 | `index.blade.php` |
| T3: SSL bypass | P1 | 5m | T1 | `QuizifyController.php` |
| T4: Env hardening | P0 | 20m | — | `.env` |
| T5: Rate limiting | P1 | 15m | T3 | `web.php`, `AppServiceProvider.php` |
| T6: CSP headers | P1 | 20m | T2 | new middleware, `bootstrap/app.php` |
| T7: Dependencies | P2 | 15m | All | `composer.lock`, `package-lock.json` |

---

## Task T1: Fix API Key Exposure

**File(s)**: `config/services.php`, `app/Http/Controllers/QuizifyController.php`

1. Add Groq config to `config/services.php`
2. Replace `env('GROQ_API_KEY')` with `config('services.groq.api_key')`

---

## Task T2: Fix XSS Vulnerability

**File(s)**: `resources/views/index.blade.php`

1. Replace `renderResult()` with safe DOM manipulation (textContent)
2. Replace `cekJawaban()` to use textContent instead of innerHTML

---

## Task T3: Remove SSL Verification Bypass

**File(s)**: `app/Http/Controllers/QuizifyController.php`

1. Remove `withoutVerifying()` from HTTP client call

---

## Task T4: Environment Security Hardening

**File(s)**: `.env`

1. Set `APP_ENV=production`, `APP_DEBUG=false`
2. Set `SESSION_ENCRYPT=true`
3. Create dedicated MySQL user (requires manual SQL execution)

---

## Task T5: Add Rate Limiting

**File(s)**: `routes/web.php`, `app/Providers/AppServiceProvider.php`

1. Define named rate limiter 'generate' (10/min per IP)
2. Add `throttle:generate` middleware to route

---

## Task T6: Add CSP Headers

**File(s)**: New `app/Http/Middleware/ContentSecurityPolicy.php`, `bootstrap/app.php`

1. Create CSP middleware
2. Register in bootstrap/app.php

---

## Task T7: Update Dependencies

**File(s)**: `composer.lock`, `package-lock.json`

1. Run `composer update` for guzzle/psr7
2. Run `npm audit fix`

---

## Post-Sprint Verification

```bash
php artisan config:cache && php artisan config:clear
grep -r "env(" app/ --include="*.php" | grep -v "config/"
grep "innerHTML" resources/views/index.blade.php
grep "withoutVerifying" app/ -r
curl -I http://localhost/ | grep -i "content-security-policy"
composer audit && npm audit
```
