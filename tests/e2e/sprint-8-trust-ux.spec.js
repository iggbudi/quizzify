// @ts-check
import { test, expect } from '@playwright/test';

/**
 * Sprint 8 — Trust & First Session UX
 */

test.describe('Sprint 8 - Trust & First Session UX', () => {
  test('Hero value proposition is visible', async ({ page }) => {
    await page.goto('/');
    await expect(
      page.getByRole('heading', {
        name: /rangkuman kunci \+ soal latihan/i,
      })
    ).toBeVisible();
    await expect(page.getByText(/bukan chat ai bebas/i)).toBeVisible();
  });

  test('Three-step how-to is present', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText(/paste materi/i)).toBeVisible();
    await expect(page.getByText(/ai rangkum \+ buat kuis/i)).toBeVisible();
    await expect(page.getByText(/cek jawaban & simpan pdf/i)).toBeVisible();
  });

  test('Privacy / trust line is honest and visible', async ({ page }) => {
    await page.goto('/');
    const trust = page.locator('#trustLine');
    await expect(trust).toBeVisible();
    await expect(trust).toContainText(/layanan AI/i);
    await expect(trust).toContainText(/tidak menyimpan riwayat/i);
  });

  test('Empty state shows sample summary and sample question', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText(/contoh rangkuman/i)).toBeVisible();
    await expect(page.getByText(/contoh soal/i)).toBeVisible();
    await expect(page.getByText(/machine learning/i).first()).toBeVisible();
  });

  test('Meta description and title communicate study value', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/rangkuman|kuis|materi/i);
    const desc = page.locator('meta[name="description"]');
    await expect(desc).toHaveAttribute('content', /materi kuliah|rangkuman|kuis/i);
  });

  test('Short materi shows actionable client validation error', async ({ page }) => {
    await page.goto('/');
    await page.locator('#materiInput').fill('teks pendek saja');
    await page.locator('#generateBtn').click();
    const err = page.locator('#errorMsg');
    await expect(err).toBeVisible();
    await expect(err).toContainText(/50 karakter/i);
    await expect(err).not.toContainText(/API Key/i);
  });

  test('Loading stage element exists for multi-step wait UX', async ({ page }) => {
    await page.goto('/');
    const stage = page.locator('#loadingStage');
    await expect(stage).toHaveCount(1);
    // Hidden until generate; still in DOM for stage rotation
    await expect(page.locator('#loading')).toBeHidden();
  });

  test('No large inline scripts (CSP regression)', async ({ page }) => {
    await page.goto('/');
    const inlineScripts = await page.locator('script:not([src])').all();
    let largeInline = 0;
    for (const el of inlineScripts) {
      const text = (await el.textContent())?.trim() ?? '';
      if (text.length > 200) largeInline++;
    }
    expect(largeInline).toBe(0);
  });
});
