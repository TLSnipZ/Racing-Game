import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';

for (const touch of [false, true]) {
  test.describe(touch ? 'touch' : 'keyboard', () => {
    test.use({
      viewport: touch ? { width: 390, height: 844 } : { width: 1366, height: 800 },
      hasTouch: touch, isMobile: touch,
    });

    test('race, time slip, rematch, false start, reset and interruption leave storage alone', async ({ page, baseURL }) => {
      const errors: string[] = [];
      page.on('pageerror', e => errors.push(e.message));
      // Serve only the built document, fail any attempt to fetch assets or use a backend.
      await page.route('**/*', route => {
        const req = route.request();
        if (req.url() === baseURL && req.resourceType() === 'document' && req.method() === 'GET') {
          return route.fulfill({ path: fileURLToPath(new URL('./dist/index.html', import.meta.url)) });
        }
        errors.push(req.url());
        return route.abort();
      });
      // Disposable browser context with a sentinel, never a real game save.
      await page.addInitScript(() => {
        localStorage.setItem('kagehama:save', 'untouched');
        for (const method of ['setItem', 'clear', 'removeItem', 'getItem']) {
          Object.defineProperty(Storage.prototype, method, {
            value: () => { throw new Error('Storage access: ' + method); },
          });
        }
      });
      await page.clock.install({ time: new Date('2026-01-01T10:00:00Z') });
      await page.clock.pauseAt(new Date('2026-01-01T10:00:05Z'));
      await page.goto('/');
      const action = () => touch ? page.locator('#action').tap() : page.keyboard.press('Space');
      const reset = () => touch ? page.locator('#reset').tap() : page.keyboard.press('r');
      // Keep gaps shorter than the suspension threshold, even on a fast test clock.
      async function advance(ms: number) {
        while (ms > 500) {
          await page.clock.fastForward(500);
          ms -= 500;
        }
        await page.clock.fastForward(ms);
      }

      await action();
      await expect(page.locator('#call')).toHaveText('Get ready');
      await advance(2600);
      await expect(page.locator('#call')).toHaveText('Launch!');
      await action();
      for (const [i, dt] of [2440, 2480, 3700, 6720].entries()) {
        await advance(dt);
        await expect(page.locator('#call')).toHaveText('Shift!');
        await action();
        await expect(page.locator('#gear')).toHaveText(String(i + 2));
      }
      await advance(1000);
      await expect(page.locator('#verdict')).toHaveText('You win');
      await expect(page.locator('#splits tr').last().locator('td')).toHaveText(['Total', '15.865 s', '16.115 s']);
      await expect(page.locator('#distance')).toHaveText('402');
      await expect(page.locator('#action')).toBeInViewport({ ratio: 1 });
      await expect(page.locator('.slip')).toBeInViewport({ ratio: 1 });

      await action();
      await expect(page.locator('#result')).toBeHidden();
      await expect(page.locator('#gear')).toHaveText('1');
      await expect(page.locator('#distance')).toHaveText('0');
      await advance(250);
      await action();
      await expect(page.locator('#call')).toHaveText('False start');
      await reset();
      await expect(page.locator('#verb')).toHaveText('Start run');
      await action();
      await advance(2700);
      await action();
      await advance(1000);
      await reset();
      await advance(5000);
      await expect(page.locator('#verb')).toHaveText('Start run');
      await expect(page.locator('#distance')).toHaveText('0');
      await action();
      await advance(2700);
      await action();
      await advance(1000);
      if (touch) {
        await page.evaluate(() => {
          Object.defineProperty(document, 'hidden', { value: true });
          document.dispatchEvent(new Event('visibilitychange'));
        });
      } else {
        await page.evaluate(() => window.dispatchEvent(new Event('blur')));
      }
      await advance(20000);
      await expect(page.locator('#call')).toHaveText('Run interrupted');
      await expect(page.locator('#result')).toBeHidden();
      await reset();
      await expect(page.locator('#clock')).toHaveText('0.000');
      await expect(page.locator('#speed')).toHaveText('0');
      expect(await page.evaluate(() => [localStorage.length, localStorage['kagehama:save'], sessionStorage.length]))
        .toEqual([1, 'untouched', 0]);
      expect(errors).toEqual([]);
    });
  });
}
