import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const axeTags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

async function axe(page) {
  const { violations } = await new AxeBuilder({ page }).withTags(axeTags).analyze();
  return violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.length} node(s) — ${v.nodes[0]?.target}`);
}

test.describe('Journey 1 — recruiter in 30 seconds', () => {
  test('identity, résumé and contact are reachable without the 3D world @mobile', async ({ page, request }) => {
    const t0 = Date.now();
    await page.goto('/portfolio');
    await expect(page.getByRole('heading', { level: 1, name: /Jishnu M/ })).toBeVisible();

    const resume = page.getByRole('link', { name: /Résumé/ }).first();
    await expect(resume).toHaveAttribute('href', '/Jishnu_M_Resume.pdf');
    const pdf = await request.get('/Jishnu_M_Resume.pdf');
    expect(pdf.status()).toBe(200);
    expect(pdf.headers()['content-type']).toContain('pdf');

    await page.locator('#contact').scrollIntoViewIfNeeded();
    await expect(page.locator('#contact')).toBeVisible();
    await expect(page.locator('#contact').getByRole('link', { name: /LinkedIn/i }).first()).toBeVisible();
    // The whole journey (load → résumé → contact) must comfortably fit in 30 s.
    expect(Date.now() - t0).toBeLessThan(30_000);
  });

  test('the recruiter page does not download three.js', async ({ page }) => {
    const scripts = [];
    page.on('request', (r) => r.resourceType() === 'script' && scripts.push(r.url()));
    await page.goto('/portfolio');
    await page.waitForLoadState('networkidle');
    expect(scripts.some((u) => u.includes('/world/'))).toBe(false);
  });
});

test.describe('Journey 2 — shared project link', () => {
  test('/projects/trueglyph opens the case study directly and closes to the projects list', async ({ page }) => {
    await page.goto('/projects/trueglyph');
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByRole('heading', { name: /TrueGlyph/ }).first()).toBeVisible();
    await expect(page).toHaveTitle(/TrueGlyph/);
    await dialog.getByRole('button', { name: 'Close case study' }).click();
    await expect(dialog).toBeHidden();
    await expect(page).toHaveURL(/\/portfolio#projects$/);
  });

  test('opening a card pushes a URL and Back closes it', async ({ page }) => {
    await page.goto('/portfolio#projects');
    await page.locator('#projects').getByRole('button', { name: /CropCast/ }).first().click();
    await expect(page).toHaveURL(/\/projects\/cropcast$/);
    await page.goBack();
    await expect(page.getByRole('dialog')).toBeHidden();
  });
});

test.describe('Journey 3 — ask Yuri', () => {
  test('answers from verified content and refuses to guess', async ({ page }) => {
    await page.goto('/portfolio');
    await page.getByRole('button', { name: /Ask Yuri/ }).click();
    const box = page.getByPlaceholder(/Ask about projects/);
    await box.fill('What did he do at GE Aerospace?');
    await box.press('Enter');
    const panel = page.locator('#yuri-panel');
    await expect(panel).toContainText(/Deal Evaluation Tool/);

    await box.fill('What is his favourite food?');
    await box.press('Enter');
    await expect(panel).toContainText(/won’t guess/);
  });
});

test.describe('Journey 4 — explore the 3D world', () => {
  test('"/" opens the world, which boots without errors and ships the MIT licence', async ({ page, request }) => {
    test.setTimeout(150_000); // the game is heavy under the software renderer the e2e browser uses
    await page.goto('/portfolio');
    await expect(page.getByRole('link', { name: /3D world/i }).first()).toHaveAttribute('href', '/world/');

    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('/');
    await expect(page).toHaveURL(/\/world\/$/);
    await expect(page).toHaveTitle(/Jishnu/);
    // The MIT licence notice must ship with the port (linked from the Credits panel)
    expect(await page.content()).toContain('href="license.txt"');
    expect(await (await request.get('/world/license.txt')).text()).toContain('MIT License');
    // Resources and physics are set up (a broken areas.glb fails here with a Rapier "unreachable" trap)
    await page.waitForFunction(() => window.game?.overlay && window.game.world?.areas?.landing, null, { timeout: 120_000 });
    expect(errors).toEqual([]);
  });
});

test.describe('Journey 5 — no WebGL', () => {
  test('falls back to links instead of a blank page', async ({ page }) => {
    await page.addInitScript(() => {
      const orig = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
        return /webgl/i.test(type) ? null : orig.call(this, type, ...rest);
      };
      Object.defineProperty(Navigator.prototype, 'gpu', { get: () => undefined });
    });
    await page.goto('/world/');
    await expect(page.getByRole('heading', { name: /3D world/ })).toBeVisible();
    await expect(page.getByRole('link', { name: /Portfolio/ })).toHaveAttribute('href', '/portfolio');
    expect(await axe(page)).toEqual([]);
  });
});

test.describe('Accessibility (axe, WCAG 2.2 AA)', () => {
  test('home page', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/portfolio');
    await page.waitForLoadState('networkidle');
    expect(await axe(page)).toEqual([]);
  });

  test('case study dialog', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/projects/cropcast');
    await expect(page.getByRole('dialog')).toBeVisible();
    expect(await axe(page)).toEqual([]);
  });

  test('keyboard: skip link is the first tab stop', async ({ page }) => {
    await page.goto('/portfolio');
    await page.keyboard.press('Tab');
    await expect(page.locator(':focus')).toHaveText(/Skip/i);
  });
});
