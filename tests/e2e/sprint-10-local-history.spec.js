// @ts-check
import { test, expect } from '@playwright/test';

const STORAGE_KEY = 'quizify.studySessions.v1';

const sampleSession = {
  id: 'e2e-session-1',
  createdAt: new Date().toISOString(),
  matkul: 'Basis Data',
  materiPreview: 'Normalisasi database dan relasi antar tabel…',
  jumlahSoal: 2,
  data: {
    rangkuman: [
      'Normalisasi mengurangi redundansi data.',
      'Primary key mengidentifikasi baris secara unik.',
    ],
    kuis: [
      {
        soal: 'Apa tujuan normalisasi?',
        opsi: {
          A: 'Memperbesar database',
          B: 'Mengurangi redundansi',
          C: 'Menghapus index',
          D: 'Mematikan server',
        },
        jawaban_benar: 'B',
        penjelasan: 'Normalisasi menata data agar tidak berulang.',
      },
      {
        soal: 'Primary key harus…',
        opsi: {
          A: 'Boleh null',
          B: 'Duplikat',
          C: 'Unik',
          D: 'Berupa file',
        },
        jawaban_benar: 'C',
        penjelasan: 'Primary key unik per baris.',
      },
    ],
  },
};

async function seedHistory(page, sessions = [sampleSession]) {
  await page.addInitScript(
    ({ key, data }) => {
      localStorage.setItem(key, JSON.stringify(data));
    },
    { key: STORAGE_KEY, data: sessions }
  );
}

test.describe('Sprint 10 - Local Study Memory', () => {
  test('History section and trust copy are visible', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#historySection')).toBeVisible();
    await expect(page.locator('#historyTrust')).toContainText(/browser|perangkat|cloud/i);
    await expect(page.locator('#matkulInput')).toBeVisible();
  });

  test('Empty history shows empty state', async ({ page }) => {
    await page.goto('/');
    await page.evaluate((key) => localStorage.removeItem(key), STORAGE_KEY);
    await page.reload();
    await expect(page.locator('#historyEmpty')).toBeVisible();
    await expect(page.locator('#btnClearHistory')).toBeDisabled();
  });

  test('Seeded session appears after load', async ({ page }) => {
    await seedHistory(page);
    await page.goto('/');
    await expect(page.locator('#historyList')).toBeVisible();
    await expect(page.locator('#historyList')).toContainText('Basis Data');
    await expect(page.locator('#historyList')).toContainText(/2 soal/i);
    await expect(page.locator('#btnClearHistory')).toBeEnabled();
  });

  test('Open session restores rangkuman and kuis safely', async ({ page }) => {
    const xssSession = {
      ...sampleSession,
      id: 'e2e-xss',
      matkul: 'Keamanan Web',
      data: {
        rangkuman: ['<img src=x onerror=window.__xss=1> poin aman'],
        kuis: [
          {
            soal: '<script>window.__xss=1</script>Apa itu XSS?',
            opsi: {
              A: 'A',
              B: 'B',
              C: 'C',
              D: 'D',
            },
            jawaban_benar: 'A',
            penjelasan: '<b>html</b> tidak dieksekusi',
          },
        ],
      },
    };
    await seedHistory(page, [xssSession]);
    await page.goto('/');

    await page.getByRole('button', { name: 'Buka' }).click();
    await expect(page.locator('#resultContainer')).toBeVisible();
    await expect(page.locator('#rangkumanSection')).toContainText('poin aman');
    await expect(page.locator('#kuisList')).toContainText('Apa itu XSS?');
    await expect(page.locator('#matkulInput')).toHaveValue('Keamanan Web');

    // textContent path: raw tags may show as text, but must not execute
    const xssFlag = await page.evaluate(() => window.__xss);
    expect(xssFlag).toBeUndefined();
    await expect(page.locator('#rangkumanList img')).toHaveCount(0);
    await expect(page.locator('#kuisList script')).toHaveCount(0);
  });

  test('Delete single session removes it', async ({ page }) => {
    await seedHistory(page);
    await page.goto('/');
    page.once('dialog', (d) => d.accept());
    await page.getByRole('button', { name: 'Hapus', exact: true }).click();
    await expect(page.locator('#historyEmpty')).toBeVisible();
  });

  test('Clear all empties storage', async ({ page }) => {
    await seedHistory(page, [
      sampleSession,
      { ...sampleSession, id: 'e2e-session-2', matkul: 'Jaringan' },
    ]);
    await page.goto('/');
    await expect(page.locator('#historyList li')).toHaveCount(2);
    page.once('dialog', (d) => d.accept());
    await page.locator('#btnClearHistory').click();
    await expect(page.locator('#historyEmpty')).toBeVisible();
    const remaining = await page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY);
    expect(remaining === null || remaining === '[]').toBeTruthy();
  });

  test('History survives reload', async ({ page }) => {
    await seedHistory(page);
    await page.goto('/');
    await expect(page.locator('#historyList')).toContainText('Basis Data');
    await page.reload();
    await expect(page.locator('#historyList')).toContainText('Basis Data');
    await page.getByRole('button', { name: 'Buka' }).click();
    await expect(page.locator('#rangkumanSection li')).toHaveCount(2);
  });
});
