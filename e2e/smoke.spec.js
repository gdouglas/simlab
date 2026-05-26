const { test, expect } = require('@playwright/test');

async function goToMentalHealth(page) {
  await page.goto('/');
  await page.locator('.domain-card.unlocked').click();
  await page.waitForSelector('.tree-canvas-wrap');
}

async function openMh1Modal(page) {
  await goToMentalHealth(page);
  await page.locator('.tree-node.available').click();
  await page.waitForSelector('.modal');
}

test.describe('Domain select screen', () => {
  test('shows title and four domain cards', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('h1')).toContainText('The Research Lab');
    await expect(page.locator('.domain-card')).toHaveCount(4);
  });

  test('only Mental Health is unlocked at rep 0', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.domain-card.unlocked')).toHaveCount(1);
    await expect(page.locator('.domain-card.unlocked')).toContainText('Mental Health');
    await expect(page.locator('.domain-card.locked')).toHaveCount(3);
  });
});

test.describe('Mental Health tree', () => {
  test('HUD shows starting resources', async ({ page }) => {
    await goToMentalHealth(page);
    await expect(page.locator('.hud')).toBeVisible();
    await expect(page.locator('.hud')).toContainText('$120K');
    await expect(page.locator('.hud')).toContainText('REP');
  });

  test('tree renders with exactly one available node', async ({ page }) => {
    await goToMentalHealth(page);
    await expect(page.locator('.tree-canvas-wrap')).toBeVisible();
    await expect(page.locator('.tree-node.available')).toHaveCount(1);
    await expect(page.locator('.tree-node.available')).toContainText('Inside the Experience');
  });
});

test.describe('Study modal', () => {
  test('opens with correct title and method count', async ({ page }) => {
    await openMh1Modal(page);
    // mh1 has 5 methods: phenomenology, grounded, caseStudy, survey (all available), rct (locked — needs clinical)
    await expect(page.locator('.modal-title')).toContainText('Inside the Experience');
    await expect(page.locator('.method-card')).toHaveCount(5);
    await expect(page.locator('.method-card.disabled')).toHaveCount(1);
  });

  test('selecting a method enables the Run Study button', async ({ page }) => {
    await openMh1Modal(page);
    await page.locator('.method-card:not(.disabled)').first().click();
    await expect(page.locator('.run-btn')).toBeEnabled();
  });

  test('phenomenology produces strong fit result with debrief', async ({ page }) => {
    await openMh1Modal(page);
    await page.locator('.method-card').filter({ hasText: 'Phenomenological' }).click();
    await page.locator('.run-btn').click();

    // Running phase appears immediately
    await expect(page.locator('.running-screen')).toBeVisible();

    // Wait for the 2s setTimeout to resolve
    await page.waitForSelector('.result-fit', { timeout: 5000 });
    await expect(page.locator('.result-fit')).toContainText('STRONG FIT');
    await expect(page.locator('.debrief-box')).toBeVisible();
    await expect(page.locator('.rep-delta')).toContainText('+16');
  });

  test('completing study updates tree: mh1 done, mh2+mh3 unlocked', async ({ page }) => {
    await openMh1Modal(page);
    await page.locator('.method-card').filter({ hasText: 'Phenomenological' }).click();
    await page.locator('.run-btn').click();
    await page.waitForSelector('.result-fit', { timeout: 5000 });

    // "Continue Research →" button
    await page.locator('.run-btn').click();

    await expect(page.locator('.modal')).not.toBeVisible();
    await expect(page.locator('.tree-node.strong')).toHaveCount(1);
    await expect(page.locator('.tree-node.available')).toHaveCount(2);
  });
});
