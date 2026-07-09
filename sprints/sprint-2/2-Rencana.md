# Sprint 2 — Rencana Implementasi

**Total Estimated Time**: ~2.5 hours

---

## Task Summary

| Task ID | Task Name | Priority | Estimate | Dependencies | Files |
|---------|-----------|----------|----------|--------------|-------|
| T2.1 | Set SESSION_SECURE_COOKIE | P0 | 5m | — | `.env` |
| T2.2 | Error Handling - Groq API Error | P0 | 15m | — | `QuizifyController.php` |
| T2.3 | Error Handling - JSON Parse Error | P0 | 10m | T2.2 | `QuizifyController.php` |
| T2.4 | Error Handling - Exception Catch | P0 | 10m | T2.3 | `QuizifyController.php` |
| T2.5 | Input Sanitization - Strip HTML | P1 | 15m | T2.4 | `QuizifyController.php` |
| T2.6 | Input Sanitization - Length Limit | P1 | 10m | T2.5 | `QuizifyController.php` |
| T2.7 | Input Sanitization - Injection Detection | P1 | 30m | T2.6 | `QuizifyController.php` |
| T2.8 | Database User - Create User | P2 | 10m | — | MySQL (manual) |
| T2.9 | Database User - Grant Privileges | P2 | 10m | T2.8 | MySQL (manual) |
| T2.10 | Database User - Update .env | P2 | 5m | T2.9 | `.env` |

---

## Execution Order

```
T2.1 (Session Cookie) ──────────────────────────────────────►
                                                           │
T2.2 (Error Handling - Groq) ──► T2.3 (Error - JSON) ──► T2.4 (Error - Exception)
                                                           │
                                                           ▼
T2.5 (Input Sanitization - HTML) ──► T2.6 (Input - Length) ──► T2.7 (Input - Injection)
                                                           │
                                                           ▼
T2.8 (Database User - Create) ──► T2.9 (Database - Grants) ──► T2.10 (Database - Verify)
```

---

## Task T2.1: Set SESSION_SECURE_COOKIE

**File**: `.env`  
**Change**: Tambahkan `SESSION_SECURE_COOKIE=true`

---

## Task T2.2-T2.4: Error Handling

**File**: `QuizifyController.php`

**Pattern**: Log detail di server, return generic message ke client

### Lokasi 1 (lines 52-54): Groq API Error
```php
\Log::error('Groq API Error', ['error' => $groqError]);
return response()->json(['success' => false, 'message' => 'Terjadi kesalahan. Silakan coba lagi.'], 500);
```

### Lokasi 2 (lines 61-65): JSON Parse Error
```php
\Log::error('JSON Parse Error', ['error' => json_last_error_msg()]);
return response()->json(['success' => false, 'message' => 'Terjadi kesalahan. Silakan coba lagi.'], 500);
```

### Lokasi 3 (lines 73-76): Exception Catch
```php
\Log::error('Groq Connection Failed', ['exception' => $e->getMessage()]);
return response()->json(['success' => false, 'message' => 'Koneksi gagal. Silakan coba lagi.'], 500);
```

---

## Task T2.5-T2.7: Input Sanitization

**File**: `QuizifyController.php`

### T2.5: Strip HTML
```php
$materi = strip_tags($request->materi);
$materi = htmlspecialchars($materi, ENT_QUOTES, 'UTF-8');
```

### T2.6: Length Limit
```php
$request->validate(['materi' => 'required|string|min:50|max:10000']);
$materi = Str::limit($materi, 10000, '');
```

### T2.7: Injection Detection
```php
$injectionPatterns = [
    '/ignore\s+(all\s+)?previous\s+instructions/i',
    '/you\s+are\s+now\s+/i',
    '/system\s*:\s*/i',
    // ... more patterns
];
```

---

## Task T2.8-T2.10: Database User

**File**: MySQL, `.env`

### T2.8: Create User
```sql
CREATE USER 'quizify_app'@'localhost' IDENTIFIED BY 'strong_password';
```

### T2.9: Grant Privileges
```sql
GRANT SELECT, INSERT, UPDATE, DELETE ON quizify.* TO 'quizify_app'@'localhost';
FLUSH PRIVILEGES;
```

### T2.10: Update .env
```
DB_USERNAME=quizify_app
DB_PASSWORD=strong_password
```

---

## Verification

```bash
grep "SESSION_SECURE_COOKIE=true" .env
grep -n "strip_tags\|htmlspecialchars" app/Http/Controllers/QuizifyController.php
php artisan tinker --execute="DB::connection()->getPdo(); echo 'OK';"
```
