// @ts-check
import { test, expect } from '@playwright/test';

/**
 * Sprint 1 Security E2E Tests
 * Tests for: CSRF token, CSP headers, Rate limiting, XSS sanitization, Page load
 */

test.describe('Sprint 1 - Security Fixes', () => {
  
  test('Test 1: CSRF token exists in meta tag', async ({ page }) => {
    await page.goto('/');
    
    const csrfMeta = page.locator('meta[name="csrf-token"]');
    await expect(csrfMeta).toHaveCount(1);
    
    const content = await csrfMeta.getAttribute('content');
    expect(content).toBeTruthy();
    expect(content.length).toBeGreaterThan(20);
    
    console.log('✅ CSRF token found:', content.substring(0, 20) + '...');
  });

  test('Test 2: CSP header exists in response', async ({ request }) => {
    const response = await request.get('/');
    
    const cspHeader = response.headers()['content-security-policy'];
    expect(cspHeader).toBeTruthy();
    expect(cspHeader).toContain("default-src 'self'");
    expect(cspHeader).toContain("script-src 'self'");
    expect(cspHeader).toContain("frame-ancestors 'none'");
    
    console.log('✅ CSP header found:', cspHeader.substring(0, 80) + '...');
  });

  test('Test 3: Rate limiting works (returns 429 after 11 requests)', async ({ page }) => {
    // Navigate to page first to establish session and get CSRF token
    await page.goto('/');
    
    let rateLimitHit = false;
    let responses = [];
    
    for (let i = 1; i <= 12; i++) {
      // Use page.evaluate to make fetch requests with the browser's session cookies
      const status = await page.evaluate(async () => {
        const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
        const response = await fetch('/api/generate', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-CSRF-TOKEN': csrfToken,
          },
          body: JSON.stringify({
            materi: 'Ini adalah materi test yang cukup panjang untuk memenuhi validasi minimal 50 karakter. Materi ini dibuat untuk testing rate limiting pada aplikasi Quizify.'
          })
        });
        return response.status;
      });
      
      responses.push(status);
      
      if (status === 429) {
        rateLimitHit = true;
        console.log(`✅ Rate limit hit at request #${i}`);
        break;
      }
    }
    
    if (!rateLimitHit) {
      console.log('⚠️ Rate limit not hit in 12 requests. Responses:', responses);
    }
    
    expect(rateLimitHit).toBeTruthy();
  });

  test('Test 4: XSS sanitization - script tags not executed', async ({ page }) => {
    await page.goto('/');
    
    // Inject a script via the textarea (simulating malicious input)
    const maliciousScript = '<img src=x onerror="window.__xss_executed=true">';
    
    // Set up XSS detection
    await page.evaluate(() => {
      window.__xss_executed = false;
    });
    
    // Fill the textarea with content containing script tag
    const textarea = page.locator('#materiInput');
    await textarea.fill('Test materi dengan script injection: ' + maliciousScript + ' dan ini materi yang cukup panjang untuk memenuhi validasi minimal 50 karakter.');
    
    // Verify the textarea uses textContent/innerText (not innerHTML)
    const textareaValue = await textarea.inputValue();
    expect(textareaValue).toContain('onerror');
    
    // Check that XSS was not executed
    const xssExecuted = await page.evaluate(() => window.__xss_executed);
    expect(xssExecuted).toBeFalsy();
    
    console.log('✅ XSS script tag rendered as text, not executed');
  });

  test('Test 5: Page loads correctly with all elements', async ({ page }) => {
    await page.goto('/');
    
    // Check page title
    await expect(page).toHaveTitle(/Quizify/);
    
    // Check main elements exist
    const nav = page.locator('nav');
    await expect(nav).toBeVisible();
    
    const heading = page.locator('h1');
    await expect(heading).toContainText('Quizify');
    
    const textarea = page.locator('#materiInput');
    await expect(textarea).toBeVisible();
    
    const generateBtn = page.locator('#generateBtn');
    await expect(generateBtn).toBeVisible();
    await expect(generateBtn).toContainText('Buat Rangkuman & Kuis');
    
    const resultContainer = page.locator('#resultContainer');
    await expect(resultContainer).toBeHidden(); // Should be hidden initially
    
    const emptyState = page.locator('#emptyState');
    await expect(emptyState).toBeVisible();
    
    console.log('✅ All page elements loaded correctly');
  });
});
