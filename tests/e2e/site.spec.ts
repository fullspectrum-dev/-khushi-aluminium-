import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { GALLERY_PHOTOS } from '../../src/content/gallery.ts';

const PHOTO_COUNT = GALLERY_PHOTOS.length;

const PAGE_TYPES = [
  { name: 'home-hi', path: '/' },
  { name: 'home-en', path: '/en/' },
  { name: 'areas', path: '/areas/' },
  { name: 'service-windows', path: '/services/aluminium-windows/' },
  { name: 'service-railing-en', path: '/en/services/steel-railing/' },
  { name: 'service-partitions', path: '/services/partitions/' },
  { name: 'work', path: '/work/' },
  { name: 'contact', path: '/contact/' },
  { name: 'not-found', path: '/404.html' },
];

const VIEWPORTS = [
  { width: 320, height: 640 },
  { width: 360, height: 640 },
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1440, height: 900 },
];

test.describe('Khushi Aluminium static out/ verification', () => {
  test('zero console errors, no horizontal scroll, and hero CTAs visible on 360x640', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => errors.push(err.message));

    await page.setViewportSize({ width: 360, height: 640 });
    await page.goto('/', { waitUntil: 'networkidle' });

    const primaryCta = page.locator('section a[href="/contact#enquiry-section"]').first();
    const callCta = page.locator('header a[href="tel:+919328075327"]').first();
    await expect(primaryCta).toBeVisible();
    await expect(callCta).toBeVisible();

    const pBox = await primaryCta.boundingBox();
    const cBox = await callCta.boundingBox();
    expect(pBox && pBox.y + pBox.height <= 640).toBe(true);
    expect(cBox && cBox.y + cBox.height <= 640).toBe(true);

    for (const vp of VIEWPORTS) {
      await page.setViewportSize(vp);
      await page.waitForTimeout(100);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `Horizontal overflow at ${vp.width}x${vp.height}`).toBeLessThanOrEqual(1);
    }

    expect(errors).toEqual([]);
  });

  test('interactive sliding window loops both shutters and responds to keyboard', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    const slider = page.getByRole('slider').first();
    await slider.scrollIntoViewIfNeeded();
    const leftShutter = slider.locator('g[data-shutter="left"]');
    const rightShutter = slider.locator('g[data-shutter="right"]');
    await expect(slider).toBeVisible();

    const getTranslateX = async (loc: ReturnType<typeof slider.locator>) => {
      const transform = (await loc.getAttribute('transform')) ?? '';
      const match = /translate\(([-\d.]+)/.exec(transform);
      return match ? Number(match[1]) : 0;
    };

    // The loop starts once the window is on screen: 0.25s delay + 1.2s right shutter glide
    await expect.poll(async () => getTranslateX(rightShutter), { timeout: 6000 }).toBeLessThan(-155);
    const openedVal = Number(await slider.getAttribute('aria-valuenow'));
    expect(openedVal).toBeGreaterThanOrEqual(50);
    expect(await getTranslateX(rightShutter)).toBeLessThan(-100);
    expect(await getTranslateX(leftShutter)).toBeCloseTo(0, 1);

    // Wait for right shutter 1s pause + 1.05s close + 1s pause + 1.2s left shutter open
    await expect
      .poll(async () => getTranslateX(leftShutter), { timeout: 6000 })
      .toBeGreaterThan(100);
    expect(await getTranslateX(rightShutter)).toBeCloseTo(0, 1);

    // Keyboard input cancels the loop and controls both shutters
    await slider.focus();
    await page.keyboard.press('Home');
    expect(await slider.getAttribute('aria-valuenow')).toBe('0');
    await page.keyboard.press('ArrowLeft');
    expect(Number(await slider.getAttribute('aria-valuenow'))).toBeGreaterThan(0);
    expect(await getTranslateX(rightShutter)).toBeLessThan(0);
    await page.keyboard.press('Home');
    await page.keyboard.press('ArrowRight');
    expect(await getTranslateX(leftShutter)).toBeGreaterThan(0);
    await page.keyboard.press('End');
    expect(await slider.getAttribute('aria-valuenow')).toBe('100');

    // Confirm loop stays stopped after manual interaction
    await page.waitForTimeout(1300);
    expect(await slider.getAttribute('aria-valuenow')).toBe('100');
  });

  test('language switch preserves the current page', async ({ page }) => {
    await page.goto('/services/aluminium-windows/', { waitUntil: 'networkidle' });
    await expect(page.locator('html')).toHaveAttribute('lang', 'hi');

    await page.getByRole('link', { name: /EN .*English में देखें/ }).click();
    await expect(page).toHaveURL(/\/en\/services\/aluminium-windows/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Aluminium windows');
    // The built-in address must survive the script taking over the page.
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /^https:\/\/(?!127|localhost)/);

    await page.getByRole('link', { name: /हिं .*हिंदी में देखें/ }).click();
    await expect(page).toHaveURL(/\/services\/aluminium-windows/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'hi');
  });

  test('enquiry tool validates, converts Devanagari digits, and builds WhatsApp URLs', async ({
    page,
  }) => {
    await page.goto('/contact/', { waitUntil: 'networkidle' });

    const waLink = page.getByRole('link', { name: 'WhatsApp पर भेजें' });
    await waLink.click();
    await expect(page.getByText('कृपया चौड़ाई लिखें')).toBeVisible();

    // Fill Devanagari digits: ५ ft x ४ ft, qty २
    const widthFt = page.getByPlaceholder('5');
    const heightFt = page.getByPlaceholder('4');
    await widthFt.fill('५');
    await heightFt.fill('४');
    await expect(page.getByText('20 वर्ग फुट')).toBeVisible();

    // Sunny Bhai is chosen from the start; Suraj Bhai can be picked instead.
    await page.getByRole('button', { name: /सुरज भाई/ }).click();
    expect(await waLink.getAttribute('href')).toContain('https://wa.me/919625369398?text=');
    await page.getByRole('button', { name: /सनी भाई/ }).click();
    const href = (await waLink.getAttribute('href')) ?? '';
    expect(href.startsWith('https://wa.me/919328075327?text=')).toBe(true);
    const decoded = decodeURIComponent(href.split('?text=')[1] ?? '');
    expect(decoded).toContain('नमस्ते सनी भाई,');
    expect(decoded).toContain('साइज़: 5 फुट 0 इंच x 4 फुट 0 इंच');

    // Unknown size toggle
    await page.getByLabel(/नाप नहीं पता/).check();
    const unknownHref = (await waLink.getAttribute('href')) ?? '';
    expect(decodeURIComponent(unknownHref)).toContain('साइज़: अभी पक्का नहीं पता');
  });

  test('Google Maps iframe loads only after tap', async ({ page }) => {
    await page.goto('/contact/', { waitUntil: 'networkidle' });
    await expect(page.locator('iframe')).toHaveCount(0);
    await page.getByRole('button', { name: 'Google Maps यहीं खोलें' }).click();
    await expect(page.locator('iframe')).toHaveCount(1);
    const src = (await page.locator('iframe').first().getAttribute('src')) ?? '';
    expect(src).toContain('26.4237536,84.5197295');
  });

  test('gallery lightbox opens and closes via Escape with focus return', async ({ page }) => {
    await page.goto('/work/', { waitUntil: 'networkidle' });
    const firstTile = page.locator('button[data-gallery-tile]').first();
    await firstTile.click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText(`1 / ${PHOTO_COUNT}`);
    await page.keyboard.press('ArrowRight');
    await expect(dialog).toContainText(`2 / ${PHOTO_COUNT}`);
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(firstTile).toBeFocused();
  });

  test('usable with JavaScript disabled (SSR static HTML)', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('heading', { level: 1 })).toContainText(
      'खुशी एल्युमिनियम, कोईनी बाजार, NH-27, गोपालगंज',
    );
    await expect(page.getByText('अक्सर पूछे जाने वाले सवाल')).toBeVisible();
    // FAQ answers are open, and nothing waits for a scroll effect
    await expect(page.locator('.faq-a').first()).toBeVisible();
    await expect(page.locator('.rv-wait, .split-wait')).toHaveCount(0);

    await page.goto('/services/aluminium-windows/', { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByText('कैसे बनती है आपकी खिड़की').first()).toBeVisible();
    await expect(page.getByTestId('process-static-steps').locator('li')).toHaveCount(4);

    await page.goto('/en/', { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('heading', { level: 1 })).toContainText(
      'Khushi Aluminium, Koini Bazar, NH-27, Gopalganj',
    );
    await context.close();
  });

  test('reduced motion shows static 4-step process sequence', async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto('/services/aluminium-windows/', { waitUntil: 'networkidle' });
    const staticSteps = page.getByTestId('process-static-steps').locator('li');
    await expect(staticSteps).toHaveCount(4);
    await expect(staticSteps.first()).toBeVisible();
    await context.close();
  });

  test('services dropdown works by keyboard', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/en/', { waitUntil: 'networkidle' });
    const button = page.getByRole('button', { name: 'Services' });
    await button.focus();
    await page.keyboard.press('Enter');
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Tab');
    await expect(page.locator('#drop-services a').first()).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(page.locator('#drop-services a').nth(1)).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page.locator('#drop-services')).toHaveCount(0);
    await expect(button).toBeFocused();

    await page.keyboard.press('ArrowDown');
    await expect(page.locator('#drop-services a').first()).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/en\/services\/aluminium-windows/);
    await expect(page.locator('#drop-services')).toHaveCount(0);
  });

  test('mobile menu traps focus, locks scroll and returns focus on Escape', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/en/', { waitUntil: 'networkidle' });
    const menuButton = page.getByRole('button', { name: 'Open menu' });
    await menuButton.click();
    await expect(page.locator('#mobile-menu')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('hidden');
    for (let i = 0; i < 25; i += 1) {
      await page.keyboard.press('Tab');
      expect(await page.evaluate(() => Boolean(document.activeElement?.closest('header')))).toBe(true);
    }
    await page.keyboard.press('Escape');
    await expect(page.locator('#mobile-menu')).toHaveCount(0);
    await expect(menuButton).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('');
  });

  test('FAQ opens one answer at a time', async ({ page }) => {
    await page.goto('/en/', { waitUntil: 'networkidle' });
    const first = page.locator('.faq-q').nth(0);
    const second = page.locator('.faq-q').nth(1);
    await first.click();
    await expect(first).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('.faq-a').nth(0)).toBeVisible();
    await second.click();
    await expect(first).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('.faq-a').nth(0)).toBeHidden();
    await expect(page.locator('.faq-a').nth(1)).toBeVisible();
    await second.click();
    await expect(second).toHaveAttribute('aria-expanded', 'false');
  });

  test('every page type fits phones, sideways phones, tablets and desktops', async ({ page }) => {
    for (const pt of PAGE_TYPES) {
      await page.goto(pt.path, { waitUntil: 'load' });
      for (const vp of [...VIEWPORTS, { width: 844, height: 390 }]) {
        await page.setViewportSize(vp);
        const problem = await page.evaluate(() => {
          const pill = document.querySelector('.pill')!;
          const edge = pill.getBoundingClientRect().right;
          const inside = [...pill.querySelectorAll('a, button')].every((el) => el.getBoundingClientRect().right <= edge);
          const overflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
          return { inside, overflow: overflow > 1 };
        });
        expect(problem, `${pt.path} at ${vp.width}x${vp.height}`).toEqual({ inside: true, overflow: false });
      }
    }
  });

  test('jump links land on their section', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    for (const [path, id] of [
      ['/en/contact/#visit', 'visit'],
      ['/en/services/aluminium-windows/#upvc', 'upvc'],
    ] as const) {
      await page.goto(path, { waitUntil: 'networkidle' });
      await expect
        .poll(() => page.evaluate((el) => Math.abs((document.getElementById(el)?.getBoundingClientRect().top ?? 999) - 112), id), { timeout: 5000 })
        .toBeLessThan(40);
    }
  });

  for (const pt of PAGE_TYPES) {
    test(`axe accessibility check (no serious/critical) on ${pt.name}`, async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto(pt.path, { waitUntil: 'networkidle' });
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();

      const blocking = results.violations.filter(
        (v) => v.impact === 'serious' || v.impact === 'critical',
      );
      expect(
        blocking,
        `Axe violations on ${pt.path}: ${JSON.stringify(
          blocking.map((b) => ({ id: b.id, impact: b.impact, help: b.help, nodes: b.nodes.length })),
          null,
          2,
        )}`,
      ).toEqual([]);
    });
  }
});
