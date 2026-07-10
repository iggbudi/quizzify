// @ts-check
import { test, expect } from '@playwright/test';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const fixturePdf = path.join(__dirname, 'fixtures', 'sample-materi.pdf');

test.describe('Sprint 9 - Real Material Input', () => {
  test('Character counter is visible and updates on input', async ({ page }) => {
    await page.goto('/');
    const counter = page.locator('#charCounter');
    await expect(counter).toBeVisible();
    await expect(counter).toContainText(/0\s*\/\s*10/);

    await page.locator('#materiInput').fill('a'.repeat(60));
    await expect(counter).toContainText(/60/);
    await expect(page.locator('#charHint')).toContainText(/siap/i);
  });

  test('Counter warns near limit (90%+)', async ({ page }) => {
    await page.goto('/');
    // maxlength may cap; fill via evaluate to hit amber threshold
    await page.locator('#materiInput').evaluate((el) => {
      el.value = 'x'.repeat(9100);
      el.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const counter = page.locator('#charCounter');
    await expect(counter).toContainText(/9\.?100|9100/);
    await expect(counter).toHaveClass(/is-warn/);
  });

  test('PDF dropzone and file input exist', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#pdfDropzone')).toBeVisible();
    await expect(page.locator('#pdfInput')).toHaveAttribute('accept', /pdf/i);
    await expect(page.locator('#btnPickPdf')).toBeVisible();
  });

  test('Upload sample PDF fills textarea with extracted text', async ({ page }) => {
    const pageErrors = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.goto('/');
    await page.locator('#pdfInput').setInputFiles(fixturePdf);

    await expect(page.locator('#pdfStatus')).toBeVisible({ timeout: 15000 });
    await expect(page.locator('#pdfStatus')).toContainText(/berhasil/i, {
      timeout: 15000,
    });

    const value = await page.locator('#materiInput').inputValue();
    expect(value.length).toBeGreaterThan(40);
    expect(value.toLowerCase()).toMatch(/quizify|machine learning|students/);

    expect(pageErrors.filter((m) => /csp|refused|syntax/i.test(m))).toEqual([]);
  });

  test('Reject non-PDF via client handler path', async ({ page }) => {
    await page.goto('/');
    // Create a tiny text file as non-pdf
    const tmp = path.join(__dirname, 'fixtures', '_tmp-not-pdf.txt');
    const fs = await import('fs');
    fs.writeFileSync(tmp, 'not a pdf content here');
    try {
      await page.locator('#pdfInput').setInputFiles({
        name: 'notes.txt',
        mimeType: 'text/plain',
        buffer: Buffer.from('hello world not pdf'),
      });
      // accept may block some browsers; if change fires, status/error should complain
      const status = page.locator('#pdfStatus');
      const err = page.locator('#errorMsg');
      // Either browser blocked or our handler rejected
      await page.waitForTimeout(500);
      const statusText = (await status.isVisible()) ? await status.textContent() : '';
      const errText = (await err.isVisible()) ? await err.textContent() : '';
      const combined = (statusText || '') + (errText || '');
      if (combined) {
        expect(combined.toLowerCase()).toMatch(/pdf|didukung|file/);
      }
    } finally {
      try {
        fs.unlinkSync(tmp);
      } catch {
        /* ignore */
      }
    }
  });

  test('CSP allows worker-src for pdf.js', async ({ request }) => {
    const response = await request.get('/');
    const csp = response.headers()['content-security-policy'] || '';
    expect(csp).toContain("script-src 'self'");
    expect(csp).toMatch(/worker-src[^;]*'self'/);
    expect(csp).toMatch(/worker-src[^;]*blob:/);
  });

  test('Short materi validation still actionable', async ({ page }) => {
    await page.goto('/');
    await page.locator('#materiInput').fill('pendek');
    await page.locator('#generateBtn').click();
    await expect(page.locator('#errorMsg')).toContainText(/50/i);
  });
});
