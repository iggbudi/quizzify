// @ts-check
import { test, expect } from '@playwright/test';

/**
 * Sprint 6 Export & Share E2E Tests
 * Tests for: PDF download, Print, WhatsApp share buttons
 */

test.describe('Sprint 6 — Export & Share', () => {

  test('Test 1: Action buttons exist (3 buttons)', async ({ page }) => {
    await page.goto('/');

    // Check that action buttons container exists
    const actionButtons = page.locator('#actionButtons');
    await expect(actionButtons).toHaveCount(1);

    // Check all 3 buttons exist
    const buttons = page.locator('#actionButtons button');
    await expect(buttons).toHaveCount(3);

    // Verify button text content
    const buttonTexts = ['Download PDF', 'Print', 'Share WhatsApp'];
    for (let i = 0; i < 3; i++) {
      const text = await buttons.nth(i).textContent();
      expect(text).toContain(buttonTexts[i]);
    }

    console.log('✅ All 3 action buttons exist');
  });

  test('Test 2: Buttons hidden initially', async ({ page }) => {
    await page.goto('/');

    const actionButtons = page.locator('#actionButtons');
    
    // Should be hidden initially (before any results)
    const classes = await actionButtons.getAttribute('class');
    expect(classes).toContain('hidden');

    console.log('✅ Action buttons are hidden initially');
  });

  test('Test 3: App loads correctly with all UI elements', async ({ page }) => {
    await page.goto('/');

    // Verify title
    await expect(page).toHaveTitle(/Quizify/);

    // Verify nav
    const nav = page.locator('nav');
    await expect(nav).toBeVisible();

    // Verify textarea
    const textarea = page.locator('#materiInput');
    await expect(textarea).toBeVisible();

    // Verify generate button
    const generateBtn = page.locator('#generateBtn');
    await expect(generateBtn).toBeVisible();

    // Verify dropdown selector exists
    const dropdown = page.locator('#jumlahSoal');
    await expect(dropdown).toBeVisible();

    // Verify progress counter exists (hidden inside resultContainer)
    const progressCounter = page.locator('#progressCounter');
    await expect(progressCounter).toHaveCount(1);

    console.log('✅ App loads correctly with all UI elements');
  });
});
