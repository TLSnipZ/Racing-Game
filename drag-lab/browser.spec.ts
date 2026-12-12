import pendingRin from './fixtures/drag002-pending-rin.json' with { type: 'json' };
import { fileURLToPath } from 'node:url';
import { expect, test, type Page } from '@playwright/test';

async function prepare(page: Page, baseURL: string | undefined, touch: boolean, upgrade = false) {
  const click = (selector: string) => touch ? page.locator(selector).first().tap() : page.locator(selector).first().click();
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  // Serve only the built document, fail any attempt to fetch assets or use a backend.
  await page.route('**/*', route => {
    const req = route.request();
    if (req.url().split('?')[0] === baseURL && req.resourceType() === 'document' && req.method() === 'GET') {
      return route.fulfill({ path: fileURLToPath(new URL('./dist/index.html', import.meta.url)) });
    }
    errors.push(req.url());
    return route.abort();
  });
  // Disposable browser context with a sentinel, never a real game save.
  await page.addInitScript(old => {
    if (!localStorage.length) {
      localStorage.setItem('kagehama:save', 'untouched');
      if (old) localStorage.setItem('kagehama:drag-lab:v1',old);
    }
    const demo = new URLSearchParams(location.search).get('demo') === '1';
    const key = demo ? 'kagehama:drag-lab:demo:v2' : 'kagehama:drag-lab:v2';
    for (const method of ['setItem', 'clear', 'removeItem', 'getItem'] as const) {
      const native = Storage.prototype[method];
      Object.defineProperty(Storage.prototype, method, {
        value(...args: string[]) {
          if (args[0] !== key && !(!demo && method === 'getItem' && args[0] === 'kagehama:drag-lab:v1')) throw new Error('Forbidden storage access: ' + method);
          return Reflect.apply(native, this, args);
        },
      });
    }
  }, upgrade ? JSON.stringify(pendingRin) : '');
  await page.clock.install({ time: new Date('2026-01-01T10:00:00Z') });
  await page.clock.pauseAt(new Date('2026-01-01T10:00:05Z'));
  if (upgrade) await page.clock.setFixedTime(new Date('2026-01-03T01:00:00Z'));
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

  if (!upgrade) await click('#choose-rz-t');
  return { click, advance, action, reset, errors };
}

for (const touch of [false, true]) {
  test.describe(touch ? 'touch' : 'keyboard', () => {
    test.use({
      viewport: touch ? { width: 390, height: 844 } : { width: 1366, height: 800 },
      hasTouch: touch, isMobile: touch,
    });

    test('DRAG-001 stock time slip, rematch, false start, reset and interruption', async ({ page, baseURL }) => {
      const { click, action, reset, advance, errors } = await prepare(page, baseURL, touch);
      await click('#race');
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
      await expect(page.locator('#verb')).toHaveText('Rematch');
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
        .toEqual([2, 'untouched', 0]);
      expect(errors).toEqual([]);
    });

    test('new save to first crew collection, reload, offline cap and isolated reset', async ({ page, baseURL }) => {
      test.setTimeout(60000);
      const { click, action, advance, errors } = await prepare(page, baseURL, touch);
      const balance = (amount: string) => expect(page.locator('#balance')).toHaveText('¥' + amount);
      await click('[data-view=tuning]');
      await click('[data-part=street]');
      await click('#fit');
      await expect(page.locator('#notice')).toContainText('Not enough');
      await balance('0');
      await click('[data-view=garage]');
      await click('[data-length="201"]');
      await click('#race');
      await action();
      await advance(2600);
      await action();
      await advance(16000);
      await expect(page.locator('#verdict')).toHaveText('Nori wins');
      await expect(page.locator('#distance')).toHaveText('201');
      await page.reload();
      await balance('0');
      await click('[data-claim]');
      await balance('7,000');
      await page.reload();
      await expect(page.locator('[data-claim]')).toHaveCount(0);
      await expect(page.locator('[data-view=crew]')).toHaveCount(0);
      await balance('7,000');

      await click('[data-view=tuning]');
      for (const key of ['street', '', 'street']) {
        await click(`[data-slot=tires][data-part="${key}"]`);
        await click('#fit');
        await balance('500');
      }
      await page.reload();
      await click('[data-length="402"]');
      await click('#race');
      await action();
      await advance(2600);
      await action();
      for (const dt of [2295,2480,3705,6715]) {
        await advance(dt);
        await expect(page.locator('#call')).toHaveText('Shift!');
        await action();
      }
      await advance(1100);
      await expect(page.locator('#verdict')).toHaveText('You win');
      await expect(page.locator('#clock')).toHaveText('15.745');
      await action();
      await click('#leave');
      await balance('10,500');
      await click('[data-view=crew]');
      await click('#crew-action');
      await click('[data-view=garage]');
      await expect(page.locator('#race')).toBeEnabled();
      await page.clock.fastForward(31000);
      await page.reload();
      await expect(page.locator('#bank')).toContainText('¥300 ready');
      await click('#bank');
      await click('#crew-action');
      await balance('10,800');
      await expect(page.locator('#crew-action')).toBeDisabled();
      await page.reload();
      await balance('10,800');
      await expect(page.locator('#bank')).toContainText('¥0 ready');
      await page.clock.setFixedTime(new Date('2025-12-30T01:00:00Z'));
      await page.reload();
      await expect(page.locator('#bank')).toContainText('Clock moved back');
      await click('#bank');
      await expect(page.locator('#crew-action')).toBeDisabled();
      await page.clock.setFixedTime(new Date('2026-01-03T01:00:00Z'));
      await page.reload();
      await expect(page.locator('#bank')).toContainText('¥288,000 ready');
      await click('#bank');
      await click('#crew-action');
      await page.reload();
      await balance('298,800');
      await expect(page.locator('.goal')).toContainText('Beat Rin');
      await expect(page.locator('#bank')).toContainText('¥0 ready');
      // The crew can fund the setup. Only an active, faster run can award the title.
      await click('[data-view=tuning]');
      for (const key of ['slick','long']) {
        await click(`[data-part="${key}"]`);
        await click('#fit');
      }
      await click('[data-view=garage]');
      await click('[data-rival=rin]');
      await click('#race');
      await action();
      await advance(2600);
      await action();
      for (const dt of [2625,3410,4850]) {
        await advance(dt);
        await expect(page.locator('#call')).toHaveText('Shift!');
        await action();
      }
      await advance(5300);
      await expect(page.locator('#verdict')).toHaveText('You win');
      await expect(page.locator('#clock')).toHaveText('15.595');
      await action();
      await page.reload();
      await balance('285,800');
      await expect(page.locator('.goal')).toContainText('Dockyard champion');
      await click('[data-car=pico-rs]');
      await balance('253,800');
      await click('[data-view=tuning]');
      await expect(page.locator('[data-part=boost]')).toHaveCount(0);
      await click('[data-view=garage]');
      await click('[data-car=tora-85]');
      await balance('211,800');
      await click('[data-car=rz-t]');
      await balance('211,800');
      await click('#erase');
      await click('[value=erase]');
      await expect(page.locator('#choose-rz-t')).toBeVisible();
      expect(await page.evaluate(() => [localStorage.length, localStorage['kagehama:save'], sessionStorage.length]))
        .toEqual([1, 'untouched', 0]);
      expect(errors).toEqual([]);
    });

    test('DRAG-002 migration, Ironworks, crew switch and separate demo', async ({page, baseURL}) => {
      test.setTimeout(80000);
      const {click, advance, action, errors} = await prepare(page,baseURL,touch,true);
      const normal = () => page.evaluate(() => localStorage['kagehama:drag-lab:v2']);
      const legacy = () => page.evaluate(() => localStorage['kagehama:drag-lab:v1']);
      const balance = (amount: string) => expect(page.locator('#balance')).toHaveText('¥'+amount);
      async function drive(shifts: number[], time: string) {
        await click('#race');
        await action();
        await advance(2600);
        await action();
        for (const dt of shifts) {
          await advance(dt);
          await expect(page.locator('#call')).toHaveText('Shift!');
          await action();
        }
        await advance(5500);
        await expect(page.locator('#clock')).toHaveText(time);
        await expect(page.locator('#verdict')).toHaveText('You win');
        await action();
        await click('#leave');
      }

      await balance('270,800');
      await expect(page.locator('[data-district]')).toHaveCount(0);
      await click('[data-claim]');
      await page.reload();
      await balance('285,800');
      await expect(page.locator('[data-claim]')).toHaveCount(0);
      await click('[data-district=ironworks]');
      await expect(page.locator('.setup h2')).toHaveText('Foundry');
      await drive([3500,3410],'10.830');
      await click('[data-length="402"]');
      await expect(page.locator('.setup h2')).toHaveText('Mill straight');
      await drive([2625,3410,4850],'15.595');
      await page.reload();
      await balance('315,800');
      await expect(page.locator('.goal')).toContainText('2/2 wins');

      // The old save carried a running detail job. Use the same time origin.
      await page.clock.setFixedTime(new Date('2026-01-03T01:00:31Z'));
      await click('[data-view=crew]');
      await click('#crew-action');
      await balance('316,100');
      await click('[data-job=freight]');
      await expect(page.locator('.rate')).toContainText('¥1,800');
      await click('#crew-action');
      await page.clock.setFixedTime(new Date('2026-01-03T01:02:31Z'));
      await page.reload();
      await expect(page.locator('#bank')).toContainText('¥1,800 ready');
      await click('#bank');
      await click('#crew-action');
      await page.reload();
      await balance('317,900');
      await expect(page.locator('#bank')).toContainText('¥0 ready');
      await click('#profile-link');
      await expect(page.locator('.profiles')).toContainText('Demo');
      const snapshot = await normal();
      await balance('0');
      await click('[data-view=tuning]');
      await click('[data-part=slick]');
      await expect(page.locator('.quote tr').nth(1).locator('td')).toHaveText(['201 m','11.500 s','10.800 s']);
      await click('#fit');
      await click('[data-view=garage]');
      await drive([3040,2480,3705],'10.800');
      await page.reload();
      await balance('15,000');
      await click('#erase');
      await click('[value=erase]');
      await balance('0');
      expect(await normal()).toEqual(snapshot);
      await click('#profile-link');
      await balance('317,900');
      await expect(page.locator('.goal')).toContainText('2/2 wins');
      await click('#erase');
      await click('[value=erase]');
      await expect(page.locator('#choose-rz-t')).toBeVisible();
      await page.reload();
      await expect(page.locator('#choose-rz-t')).toBeVisible();
      expect(await legacy()).toBe(JSON.stringify(pendingRin));
      expect(await page.evaluate(() => localStorage['kagehama:save'])).toBe('untouched');
      expect(errors).toEqual([]);
    });
  });
}
