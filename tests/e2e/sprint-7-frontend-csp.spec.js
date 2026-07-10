// @ts-check
import { test, expect } from '@playwright/test';

/**
 * Sprint 7 — Frontend integrity & CSP alignment
 * - No reliance on large inline scripts
 * - script-src 'self' compatible assets
 */

test.describe('Sprint 7 - Frontend & CSP', () => {
  test('Page loads without script syntax errors', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/');
    await page.waitForLoadState('networkidle');

    const syntaxErrors = errors.filter((m) =>
      /syntax|unexpected token/i.test(m)
    );
    expect(syntaxErrors).toEqual([]);
  });

  test('CSP header includes script-src self', async ({ request }) => {
    const response = await request.get('/');
    const csp = response.headers()['content-security-policy'];
    expect(csp).toBeTruthy();
    expect(csp).toContain("script-src 'self'");
  });

  test('Scripts are served from build or vite, not inline block', async ({ page }) => {
    await page.goto('/');
    const inlineScripts = await page.locator('script:not([src])').all();
    let largeInline = 0;
    for (const el of inlineScripts) {
      const text = (await el.textContent())?.trim() ?? '';
      if (text.length > 200) largeInline++;
    }
    expect(largeInline).toBe(0);
  });

  test('CSRF token still present', async ({ page }) => {
    await page.goto('/');
    const csrf = page.locator('meta[name="csrf-token"]');
    await expect(csrf).toHaveCount(1);
    const content = await csrf.getAttribute('content');
    expect(content?.length).toBeGreaterThan(20);
  });

  test('Generate button is wired', async ({ page }) => {
    await page.goto('/');
    const btn = page.locator('#generateBtn');
    await expect(btn).toBeVisible();
    await expect(btn).toBeEnabled();
  });
});