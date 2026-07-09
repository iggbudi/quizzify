# Sprint 1 — Analisis Security Vulnerabilities

**Date**: 2026-07-10  
**Laravel Version**: 12.60.2  

---

## Finding 1: API Key Exposure via Direct `env()` Usage

**Severity**: 🔴 CRITICAL  
**File**: `app/Http/Controllers/QuizifyController.php` (line 40)

### Root Cause
Direct `env()` call in controller bypasses Laravel's config caching mechanism.

### Evidence
```php
'Authorization' => 'Bearer ' . env('GROQ_API_KEY'),
```

### Impact
1. Config cache breakage when `php artisan config:cache` is run
2. Key leakage risk in error traces (APP_DEBUG=true)
3. Violates Laravel best practice

### Fix
- Add to `config/services.php`: `'groq' => ['api_key' => env('GROQ_API_KEY')]`
- Replace in controller: `config('services.groq.api_key')`

---

## Finding 2: XSS Vulnerability via Unsanitized `innerHTML`

**Severity**: 🔴 CRITICAL  
**File**: `resources/views/index.blade.php` (lines 112-161)

### Root Cause
AI-generated content rendered directly into DOM via `innerHTML` without sanitization.

### Vulnerable Locations
- Lines 126-130: Quiz options rendering
- Line 141: Quiz container (`kuisList.innerHTML += kuisHTML`)
- Lines 157, 161: Answer explanation

### Attack Vector
User submits malicious materi → prompt injection → AI returns HTML → innerHTML executes XSS

### Fix
- Use `textContent` for all dynamic values
- Or add DOMPurify for sanitization

---

## Finding 3: SSL Verification Bypass

**Severity**: 🟡 MEDIUM  
**File**: `app/Http/Controllers/QuizifyController.php` (line 39)

### Root Cause
`withoutVerifying()` disables SSL certificate verification for Groq API calls.

### Impact
- MITM attack vulnerability
- API key interception
- AI response manipulation (enables XSS injection)

### Fix
- Remove `withoutVerifying()` for production

---

## Finding 4: Database Security Misconfiguration

**Severity**: 🟠 HIGH  
**File**: `.env`

### Issues
| Issue | Current | Required |
|-------|---------|----------|
| DB_USERNAME | root | Dedicated app user |
| DB_PASSWORD | (empty) | Strong password |
| APP_ENV | local | production |
| APP_DEBUG | true | false |
| SESSION_ENCRYPT | false | true |

### Fix
- Create dedicated MySQL user with minimal privileges
- Update .env for production

---

## Finding 5: Dependency Vulnerabilities

### PHP (9 CVEs)
- guzzlehttp/guzzle: CVE-2026-55767, CVE-2026-55568
- guzzlehttp/psr7: CVE-2026-55766, CVE-2026-49214, CVE-2026-48998
- laravel/framework, symfony packages

### NPM (5 CVEs)
- shell-quote: Critical
- form-data: High
- vite: High (2x)
- esbuild: Low

### Fix
- `composer update`
- `npm audit fix`

---

## Finding 6: Missing Rate Limiting

**Severity**: 🟡 MEDIUM  
**File**: `routes/web.php` (line 7)

### Fix
```php
Route::post('/api/generate', [QuizifyController::class, 'generate'])
    ->middleware('throttle:10,1');
```

---

## Finding 7: Missing CSP Headers

**Severity**: 🟡 MEDIUM  
**File**: `bootstrap/app.php`

### Fix
Add CSP middleware with appropriate headers.

---

## Priority Order

1. **P0**: Finding 1 (API key) + Finding 2 (XSS)
2. **P0**: Finding 4 (DB security + debug mode)
3. **P1**: Finding 3 (SSL bypass) + Finding 5b (npm audit fix)
4. **P1**: Finding 6 (rate limiting) + Finding 7 (CSP)
5. **P2**: Finding 5a (composer update)
