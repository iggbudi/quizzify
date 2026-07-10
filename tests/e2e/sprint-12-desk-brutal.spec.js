// @ts-check
import { test, expect } from '@playwright/test';

test.describe('Sprint 12 - Study Desk Brutal visual system', () => {
  test('Body uses desk skin', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('body.desk')).toBeVisible();
  });

  test('Primary CTA is accent brutal style without emoji', async ({ page }) => {
    await page.goto('/');
    const btn = page.locator('#generateBtn');
    await expect(btn).toHaveClass(/btn-primary/);
    await expect(btn).toContainText(/gas|rangkum|kuis/i);
    const text = await btn.innerText();
    expect(text).not.toMatch(/📄|✨|🚀/);
  });

  test('Action buttons use secondary style without emoji labels', async ({ page }) => {
    await page.goto('/');
    // force show action bar for inspection of markup classes
    await page.locator('#actionButtons').evaluate((el) => el.classList.remove('hidden'));
    await expect(page.locator('#btnDownloadPdf')).toHaveClass(/btn-secondary/);
    await expect(page.locator('#btnShareWa')).toHaveClass(/btn-secondary/);
    await expect(page.locator('#btnDownloadPdf')).toContainText('Download PDF');
    await expect(page.locator('#btnDownloadPdf')).not.toContainText('📄');
  });

  test('Chip toggles control hidden selects', async ({ page }) => {
    await page.goto('/');
    await page.locator('[data-chips-for="jumlahSoal"] .chip[data-value="5"]').click();
    await expect(page.locator('#jumlahSoal')).toHaveValue('5');
    await page.locator('[data-chips-for="tingkatSoal"] .chip[data-value="sulit"]').click();
    await expect(page.locator('#tingkatSoal')).toHaveValue('sulit');
  });

  test('No large inline scripts and CSP script-src self', async ({ page, request }) => {
    await page.goto('/');
    const inlineScripts = await page.locator('script:not([src])').all();
    let largeInline = 0;
    for (const el of inlineScripts) {
      const text = (await el.textContent())?.trim() ?? '';
      if (text.length > 200) largeInline++;
    }
    expect(largeInline).toBe(0);

    const response = await request.get('/');
    const csp = response.headers()['content-security-policy'] || '';
    expect(csp).toContain("script-src 'self'");
  });

  test('Hero value highlight still present', async ({ page }) => {
    await page.goto('/');
    await expect(
      page.getByRole('heading', { name: /rangkuman kunci \+ soal latihan/i })
    ).toBeVisible();
  });
});
