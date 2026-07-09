// @ts-check
import { test, expect } from '@playwright/test';
import { readFileSync, existsSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const BASE_DIR = resolve(__dirname, '../..');

test.describe('Sprint 3 - Defense in Depth', () => {

  test('Test 1: CI/CD workflow file exists and contains security jobs', async () => {
    const workflowPath = resolve(BASE_DIR, '.github/workflows/security-audit.yml');
    
    expect(existsSync(workflowPath), 'security-audit.yml should exist').toBeTruthy();
    
    const content = readFileSync(workflowPath, 'utf-8');
    
    // Verify it has the required audit steps
    expect(content).toContain('composer audit');
    expect(content).toContain('npm audit');
    expect(content).toContain('Security Audit');
    
    // Verify it has proper triggers
    expect(content).toContain('push');
    expect(content).toContain('pull_request');
    expect(content).toContain('schedule');
    
    console.log('✅ CI/CD workflow file exists with composer audit, npm audit, and schedule triggers');
  });

  test('Test 2: DB_PREFIX is configurable in .env', async () => {
    const envPath = resolve(BASE_DIR, '.env');
    expect(existsSync(envPath), '.env should exist').toBeTruthy();
    
    const content = readFileSync(envPath, 'utf-8');
    
    // DB_PREFIX should exist in .env (empty means no prefix)
    expect(content).toContain('DB_PREFIX=');
    
    console.log('✅ DB_PREFIX is configurable in .env');
  });

  test('Test 3: DB_PREFIX used in config/database.php', async () => {
    const dbConfigPath = resolve(BASE_DIR, 'config/database.php');
    expect(existsSync(dbConfigPath), 'config/database.php should exist').toBeTruthy();
    
    const content = readFileSync(dbConfigPath, 'utf-8');
    
    // All 5 connections should reference DB_PREFIX
    const prefixMatches = content.match(/env\('DB_PREFIX'/g);
    expect(prefixMatches, 'DB_PREFIX should appear in config').not.toBeNull();
    expect(prefixMatches.length, 'DB_PREFIX should be in all 5 connections').toBeGreaterThanOrEqual(5);
    
    console.log(`✅ DB_PREFIX referenced ${prefixMatches.length} times in config/database.php`);
  });

  test('Test 4: BaseEncryptedJob class exists with correct interfaces', async () => {
    const jobPath = resolve(BASE_DIR, 'app/Jobs/BaseEncryptedJob.php');
    expect(existsSync(jobPath), 'BaseEncryptedJob.php should exist').toBeTruthy();
    
    const content = readFileSync(jobPath, 'utf-8');
    
    // Verify class declaration
    expect(content).toContain('abstract class BaseEncryptedJob');
    
    // Verify implements ShouldBeEncrypted
    expect(content).toContain('ShouldBeEncrypted');
    
    // Verify implements ShouldQueue
    expect(content).toContain('ShouldQueue');
    
    // Verify uses Queueable trait
    expect(content).toContain('use Queueable');
    
    console.log('✅ BaseEncryptedJob exists with ShouldBeEncrypted, ShouldQueue, Queueable');
  });

  test('Test 5: Log hardening - .htaccess blocks .log files', async () => {
    const htaccessPath = resolve(BASE_DIR, 'public/.htaccess');
    expect(existsSync(htaccessPath), 'public/.htaccess should exist').toBeTruthy();
    
    const content = readFileSync(htaccessPath, 'utf-8');
    
    // Verify .log blocking rule exists
    expect(content).toContain('.log$');
    expect(content).toContain('Require all denied');
    
    console.log('✅ .htaccess blocks .log files with Require all denied');
  });

  test('Test 6: App loads correctly after Sprint 3 changes', async ({ page }) => {
    await page.goto('/');
    
    // Verify page title
    await expect(page).toHaveTitle(/Quizify/);
    
    // Verify main UI elements exist
    const nav = page.locator('nav');
    await expect(nav).toBeVisible();
    
    const heading = page.locator('h1');
    await expect(heading).toContainText('Quizify');
    
    // Verify textarea exists
    const textarea = page.locator('#materiInput');
    await expect(textarea).toBeVisible();
    
    // Verify generate button exists
    const button = page.locator('#generateBtn');
    await expect(button).toBeVisible();
    await expect(button).toContainText('Buat Rangkuman & Kuis');
    
    // Verify CSRF meta tag exists (confirms middleware working)
    const csrfMeta = page.locator('meta[name="csrf-token"]');
    await expect(csrfMeta).toHaveCount(1);
    
    console.log('✅ App loads correctly, all UI elements present');
  });
});
