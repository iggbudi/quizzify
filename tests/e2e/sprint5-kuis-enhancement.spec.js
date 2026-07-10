// @ts-check
import { test, expect } from '@playwright/test';

/**
 * Sprint 5 — Kuis Enhancement E2E Tests
 * Tests for: Dropdown selector, Progress counter, App load
 */

test.describe('Sprint 5 — Kuis Enhancement', () => {

  test('Test 1: Dropdown exists with options 5, 10, 20', async ({ page }) => {
    await page.goto('/');
    
    const dropdown = page.locator('#jumlahSoal');
    await expect(dropdown).toHaveCount(1);
    
    // Verify options
    const options = dropdown.locator('option');
    await expect(options).toHaveCount(3);
    
    await expect(options.nth(0)).toHaveText('5 Soal');
    await expect(options.nth(0)).toHaveAttribute('value', '5');
    
    await expect(options.nth(1)).toHaveText('10 Soal');
    await expect(options.nth(1)).toHaveAttribute('value', '10');
    
    await expect(options.nth(2)).toHaveText('20 Soal');
    await expect(options.nth(2)).toHaveAttribute('value', '20');
    
    // Default should be 10
    await expect(dropdown).toHaveValue('10');
    
    console.log('✅ Dropdown with options 5/10/20 exists, default is 10');
  });

  test('Test 2: Progress counter exists', async ({ page }) => {
    await page.goto('/');
    
    const counter = page.locator('#progressCounter');
    await expect(counter).toHaveCount(1);
    await expect(counter).toHaveText('0/0 terjawab');
    
    console.log('✅ Progress counter exists with initial value 0/0');
  });

  test('Test 3: App loads correctly', async ({ page }) => {
    await page.goto('/');
    
    // Check title
    await expect(page).toHaveTitle(/Quizify/);
    
    // Check nav
    const nav = page.locator('nav');
    await expect(nav).toBeVisible();
    await expect(nav.locator('h1')).toHaveText('Quizify.');
    
    // Check textarea
    const textarea = page.locator('#materiInput');
    await expect(textarea).toBeVisible();
    
    // Check dropdown
    const dropdown = page.locator('#jumlahSoal');
    await expect(dropdown).toBeVisible();
    
    // Check button
    const button = page.locator('#generateBtn');
    await expect(button).toBeVisible();
    await expect(button).toContainText(/rangkum|kuis/i);
    
    // Check CSRF meta tag
    const csrfMeta = page.locator('meta[name="csrf-token"]');
    await expect(csrfMeta).toHaveCount(1);
    const csrfContent = await csrfMeta.getAttribute('content');
    expect(csrfContent).toBeTruthy();
    expect(csrfContent.length).toBeGreaterThan(20);
    
    console.log('✅ App loads correctly with all UI elements');
  });

});
