// @ts-check
import { test, expect } from '@playwright/test';

const STORAGE_KEY = 'quizify.studySessions.v1';

const structuredSession = {
  id: 'e2e-uts-1',
  createdAt: new Date().toISOString(),
  matkul: 'Sistem Basis Data',
  materiPreview: 'Normalisasi dan ERD…',
  jumlahSoal: 2,
  data: {
    rangkuman: [
      'Normalisasi mengurangi redundansi',
      'PK unik',
      'Jangan lupa 3NF di UTS',
    ],
    rangkuman_struktur: {
      inti: ['Normalisasi mengurangi redundansi', 'Relasi antar entitas penting'],
      istilah: ['Primary key: pengenal unik baris'],
      tips_ujian: ['Jangan lupa bedakan 2NF vs 3NF'],
    },
    kuis: [
      {
        soal: 'Tujuan utama normalisasi?',
        opsi: {
          A: 'Memperbesar DB',
          B: 'Mengurangi redundansi',
          C: 'Hapus user',
          D: 'Matikan index',
        },
        jawaban_benar: 'B',
        penjelasan: 'Normalisasi menata data.',
        tingkat: 'mudah',
        topik: 'Normalisasi',
      },
      {
        soal: 'Primary key harus…',
        opsi: { A: 'Null', B: 'Duplikat', C: 'Unik', D: 'File' },
        jawaban_benar: 'C',
        penjelasan: 'PK unik.',
        tingkat: 'sulit',
        topik: 'Kunci',
      },
    ],
  },
};

test.describe('Sprint 11 - UTS output & share polish', () => {
  test('Tingkat soal control is present', async ({ page }) => {
    await page.goto('/');
    const select = page.locator('#tingkatSoal');
    await expect(select).toBeVisible();
    await expect(select.locator('option')).toHaveCount(4);
  });

  test('Structured rangkuman sections render from history', async ({ page }) => {
    await page.addInitScript(
      ({ key, data }) => {
        localStorage.setItem(key, JSON.stringify(data));
      },
      { key: STORAGE_KEY, data: [structuredSession] }
    );
    await page.goto('/');
    await page.getByRole('button', { name: 'Buka' }).click();

    const structured = page.locator('#rangkumanStructured');
    await expect(structured).toBeVisible();
    await expect(structured).toContainText('Inti materi');
    await expect(structured).toContainText('Istilah kunci');
    await expect(structured).toContainText('Tips & jebakan ujian');
    await expect(structured).toContainText('Normalisasi mengurangi redundansi');
  });

  test('Difficulty badges show on questions', async ({ page }) => {
    await page.addInitScript(
      ({ key, data }) => {
        localStorage.setItem(key, JSON.stringify(data));
      },
      { key: STORAGE_KEY, data: [structuredSession] }
    );
    await page.goto('/');
    await page.getByRole('button', { name: 'Buka' }).click();
    await expect(page.locator('#kuisList')).toContainText(/mudah/i);
    await expect(page.locator('#kuisList')).toContainText(/sulit/i);
    await expect(page.locator('#kuisList')).toContainText('Normalisasi');
  });

  test('Wrong answers fill review panel', async ({ page }) => {
    await page.addInitScript(
      ({ key, data }) => {
        localStorage.setItem(key, JSON.stringify(data));
      },
      { key: STORAGE_KEY, data: [structuredSession] }
    );
    await page.goto('/');
    await page.getByRole('button', { name: 'Buka' }).click();

    // Answer first question wrong (A instead of B)
    await page.locator('#kuisList > div').first().getByRole('button').filter({ hasText: /^A\./ }).click();
    await expect(page.locator('#reviewWrongPanel')).toBeVisible();
    await expect(page.locator('#reviewWrongList')).toContainText('Tujuan utama normalisasi');
    await expect(page.locator('#reviewWrongList')).toContainText(/Benar:\s*B/i);
  });

  test('Share WhatsApp builds short text with matkul and link', async ({ page }) => {
    await page.addInitScript(
      ({ key, data }) => {
        localStorage.setItem(key, JSON.stringify(data));
      },
      { key: STORAGE_KEY, data: [structuredSession] }
    );
    await page.goto('/');
    await page.getByRole('button', { name: 'Buka' }).click();
    await page.locator('#matkulInput').fill('Sistem Basis Data');

    const popupPromise = page.waitForEvent('popup');
    await page.locator('#btnShareWa').click();
    const popup = await popupPromise;
    const url = popup.url();
    expect(url).toMatch(/wa\.me|whatsapp\.com/i);
    const decoded = decodeURIComponent(url);
    expect(decoded).toMatch(/Sistem Basis Data|Quizify/i);
    expect(decoded.length).toBeLessThan(2500);
    await popup.close();
  });

  test('PDF button still present without CDN scripts', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#btnDownloadPdf')).toHaveCount(1);
    const scripts = await page.locator('script[src]').evaluateAll((nodes) =>
      nodes.map((n) => n.getAttribute('src') || '')
    );
    expect(scripts.some((s) => /cdnjs|cloudflare|unpkg|jsdelivr/i.test(s))).toBeFalsy();
  });
});
