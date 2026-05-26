/**
 * Design reference screenshots. Run with: npm run screenshot
 * Images are committed to e2e/screenshots/ so UI changes show diffs in PRs.
 *
 * To regenerate: npm run screenshot
 */

const { test, expect } = require('@playwright/test');
const path = require('path');

const SHOTS = path.join(__dirname, 'screenshots');

async function goToMentalHealth(page) {
  await page.goto('/');
  await page.locator('.domain-card.unlocked').click();
  await page.waitForSelector('.tree-canvas-wrap');
}

test.describe('Design screenshots', () => {
  test('01 — domain select screen', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.domain-card')).toHaveCount(4);
    await page.screenshot({ path: path.join(SHOTS, '01-domain-select.png') });
  });

  test('02 — mental health tree (initial)', async ({ page }) => {
    await goToMentalHealth(page);
    await expect(page.locator('.tree-node.available')).toHaveCount(1);
    await page.screenshot({ path: path.join(SHOTS, '02-tree-initial.png') });
  });

  test('03 — study modal method pick', async ({ page }) => {
    await goToMentalHealth(page);
    await page.locator('.tree-node.available').click();
    await page.waitForSelector('.modal');
    await page.screenshot({ path: path.join(SHOTS, '03-study-modal-pick.png') });
  });

  test('04 — study modal with method selected', async ({ page }) => {
    await goToMentalHealth(page);
    await page.locator('.tree-node.available').click();
    await page.waitForSelector('.modal');
    await page.locator('.method-card').filter({ hasText: 'Phenomenological' }).click();
    await page.screenshot({ path: path.join(SHOTS, '04-study-modal-selected.png') });
  });

  test('05 — study running animation', async ({ page }) => {
    await goToMentalHealth(page);
    await page.locator('.tree-node.available').click();
    await page.waitForSelector('.modal');
    await page.locator('.method-card').filter({ hasText: 'Phenomenological' }).click();
    await page.locator('.run-btn').click();
    // Screenshot immediately — 2s animation still in progress
    await page.screenshot({ path: path.join(SHOTS, '05-study-running.png') });
    // Wait for result before test ends
    await page.waitForSelector('.result-fit', { timeout: 5000 });
  });

  test('06 — strong fit result with debrief', async ({ page }) => {
    await goToMentalHealth(page);
    await page.locator('.tree-node.available').click();
    await page.waitForSelector('.modal');
    await page.locator('.method-card').filter({ hasText: 'Phenomenological' }).click();
    await page.locator('.run-btn').click();
    await page.waitForSelector('.result-fit', { timeout: 5000 });
    await page.screenshot({ path: path.join(SHOTS, '06-result-strong-fit.png') });
  });

  test('07 — tree after first study complete', async ({ page }) => {
    await goToMentalHealth(page);
    await page.locator('.tree-node.available').click();
    await page.waitForSelector('.modal');
    await page.locator('.method-card').filter({ hasText: 'Phenomenological' }).click();
    await page.locator('.run-btn').click();
    await page.waitForSelector('.result-fit', { timeout: 5000 });
    await page.locator('.run-btn').click(); // Continue Research
    await expect(page.locator('.modal')).not.toBeVisible();
    await page.screenshot({ path: path.join(SHOTS, '07-tree-after-study.png') });
  });
});
