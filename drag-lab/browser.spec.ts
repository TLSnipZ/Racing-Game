import previousDemo from "./fixtures/drag004-pending-demo.json" with { type: "json" };
import pendingDemo from './fixtures/drag003-pending-demo.json' with { type: 'json' };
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
    const key = demo ? 'kagehama:drag-lab:demo:v3' : 'kagehama:drag-lab:v3';
    for (const method of ['setItem', 'clear', 'removeItem', 'getItem'] as const) {
      const native = Storage.prototype[method];
      Object.defineProperty(Storage.prototype, method, {
        value(...args: string[]) {
          if (args[0] !== key && !(method==='getItem'&&args[0]===key.replace(':v3',':v2')) && !(!demo && method === 'getItem' && args[0] === 'kagehama:drag-lab:v1')) throw new Error('Forbidden storage access: ' + method);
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
      test.setTimeout(110000);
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
      await expect(page.locator('#crew-receipt')).toContainText('Dispatched');
      await click('[data-view=garage]');
      await expect(page.locator('#race')).toBeEnabled();
      await page.clock.fastForward(31000);
      await page.reload();
      await expect(page.locator('#bank')).toContainText('¥13 ready');
      await click('#bank');
      await click('#crew-action');
      await balance('10,513');
      await expect(page.locator('#crew-action')).toBeDisabled();
      await page.reload();
      await balance('10,513');
      await expect(page.locator('#bank')).toContainText('¥0 ready');
      await page.clock.setFixedTime(new Date('2025-12-30T01:00:00Z'));
      await page.reload();
      await expect(page.locator('#bank')).toContainText('Clock moved back');
      await click('#bank');
      await expect(page.locator('#crew-action')).toBeDisabled();
      await page.clock.setFixedTime(new Date('2026-01-03T01:00:00Z'));
      await page.reload();
      await expect(page.locator('#bank')).toContainText('¥12,480 ready');
      await click('#bank');
      await click('#crew-action');
      await expect(page.locator('#crew-receipt')).toContainText('Paid');
      await page.reload();
      await balance('22,993');
      await expect(page.locator('.goal')).toContainText('Beat Rin');
      await expect(page.locator('#bank')).toContainText('¥0 ready');
      // Seven more distinct shifts fund the original high-cost purchase sequence.
      for(let day=4;day<=10;day++){
        await page.clock.setFixedTime(new Date(Date.UTC(2026,0,day,1)));
        await click('#bank');
        await click('#crew-action');
        await expect(page.locator('#crew-action')).toBeDisabled();
        await click('[data-view=garage]');
      }
      await balance('110,353');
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
      await balance('97,353');
      await expect(page.locator('.goal')).toContainText('Dockyard champion');
      await click('[data-car=pico-rs]');
      await balance('65,353');
      await click('[data-view=tuning]');
      await expect(page.locator('[data-part=boost]')).toHaveCount(0);
      await click('[data-view=garage]');
      await click('[data-car=tora-85]');
      await balance('23,353');
      await click('[data-car=rz-t]');
      await balance('23,353');
      await click('#erase');
      await click('[value=erase]');
      await expect(page.locator('#choose-rz-t')).toBeVisible();
      expect(await page.evaluate(() => [localStorage.length, localStorage['kagehama:save'], sessionStorage.length]))
        .toEqual([1, 'untouched', 0]);
      expect(errors).toEqual([]);
    });

    test('DRAG-002 migration, Ironworks, crew switch and separate demo', async ({page, baseURL}) => {
      test.setTimeout(130000);
      const {click, advance, action, errors} = await prepare(page,baseURL,touch,true);
      const normal = () => page.evaluate(() => localStorage['kagehama:drag-lab:v3']);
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
      await expect(page.locator('.rate')).toContainText('¥500');
      await click('#crew-action');
      await expect(page.locator('#crew-receipt')).toContainText('Dispatched');
      await page.clock.setFixedTime(new Date('2026-01-03T01:20:31Z'));
      await page.reload();
      await expect(page.locator('#bank')).toContainText('¥500 ready');
      await click('#bank');
      await click('#crew-action');
      await expect(page.locator('#crew-receipt')).toContainText('Paid');
      await page.reload();
      await balance('316,600');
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
      await balance('316,600');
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

    test('DRAG-004 pending v2 demo, early skip, instant rematch, tab hide and reload', async ({page,baseURL}) => {
      test.setTimeout(80000);
      const {click, action, advance, errors} = await prepare(page,baseURL,touch);
      const normal = await page.evaluate(() => localStorage['kagehama:drag-lab:v3']);
      await page.addInitScript(old => {
        if (location.search === '?demo=1' && !localStorage['kagehama:drag-lab:demo:v2']) {
          localStorage['kagehama:drag-lab:demo:v2'] = old;
        }
      },JSON.stringify(pendingDemo));
      const save = () => page.evaluate(() => JSON.parse(localStorage['kagehama:drag-lab:demo:v3']));
      await page.emulateMedia({reducedMotion:'reduce'});
      await click('#profile-link');
      await expect(page.locator('[data-claim]')).toBeVisible();
      expect(await save()).toEqual(pendingDemo);
      await click('[data-claim]');
      await page.reload();
      expect((await save()).cash).toBe(15000);
      await click('#race');
      await expect(page.locator('#motion')).toHaveAttribute('aria-pressed','true');

      async function finish(delay:number) {
        for (const t of [2600+delay,3780,2705,3705]) {
          await advance(t);
          await action();
        }
        await advance(1200);
      }

      await action();
      await finish(0);
      await expect(page.locator('#skip')).toBeVisible();
      await expect(page.locator('#result')).toBeHidden();
      const receipt = await save();
      expect(receipt.last).toEqual({...pendingDemo.last,id:2});
      if (touch) await click('#skip');
      else await page.keyboard.press('Escape');
      expect(await save()).toEqual(receipt);
      await expect(page.locator('#margin')).toHaveText('0.480');
      await expect(page.locator('#splits tr').nth(1).locator('td')).toHaveText(['60 ft','3.250 s','3.320 s']);
      await expect(page.locator('#rematch')).toBeInViewport({ratio:1});

      if (touch) await click('#rematch');
      else await page.keyboard.press('r');
      expect(await save()).toMatchObject({cash:30000,last:{id:2,claimed:true}});
      await expect(page.locator('#call')).toHaveText('Get ready');
      await click('#motion');
      await expect(page.locator('#motion')).toHaveAttribute('aria-pressed','false');
      await finish(500);
      await expect(page.locator('#verdict')).toHaveText('Mei wins');
      await expect(page.locator('#margin')).toHaveText('0.020');
      await expect(page.locator('#hint')).toContainText('Lost at the start');
      await expect(page.locator('#skip')).toBeVisible();
      const loss = await save();
      expect(loss).toMatchObject({cash:30000,last:{id:3,claimed:false,total:12000,rival:11980}});
      // Playwright keeps tabs focused. Reproduce the visibility events.
      await page.evaluate(() => {
        for (const hidden of [true,false]) {
          Object.defineProperty(document,'hidden',{value:hidden,configurable:true});
          document.dispatchEvent(new Event('visibilitychange'));
        }
        Reflect.deleteProperty(document,'hidden');
      });
      await expect(page.locator('#skip')).toBeHidden();
      expect(await save()).toEqual(loss);
      await click('#leave');
      await page.reload();
      expect(await save()).toMatchObject({cash:37000,last:{id:3,claimed:true}});

      await click('#race');
      await action();
      await finish(0);
      await expect(page.locator('#skip')).toBeVisible();
      await page.reload();
      expect(await save()).toMatchObject({cash:37000,last:{id:4,claimed:false}});
      await click('[data-claim]');
      await page.reload();
      expect(await save()).toMatchObject({cash:52000,last:{id:4,claimed:true}});
      await expect(page.locator('[data-claim]')).toHaveCount(0);
      expect(await page.evaluate(() => localStorage['kagehama:drag-lab:v3'])).toEqual(normal);
      expect(errors).toEqual([]);
    });

    test('DRAG-004 unshifted finish, interruption after first crossing and sound controls', async ({page,baseURL}) => {
      test.setTimeout(50000);
      await page.addInitScript(() => {
        const readings = {voices:0, state:'off', peak:0};
        Object.assign(window,{readings});
        const Native = AudioContext;
        window.AudioContext = class extends Native {
          constructor() {
            super();
            readings.state = this.state;
            this.onstatechange = () => { readings.state = this.state; };
          }
          createOscillator() {
            readings.voices++;
            return super.createOscillator();
          }
          createGain() {
            const gain = super.createGain();
            const monitor = this.createAnalyser();
            gain.connect(monitor);
            const data = new Float32Array(monitor.fftSize);
            const measure = () => {
              monitor.getFloatTimeDomainData(data);
              readings.peak = Math.max(readings.peak,...data);
              if (this.state !== 'closed') window.requestAnimationFrame(measure);
            };
            window.requestAnimationFrame(measure);
            return gain;
          }
        };
      });
      const {click, action, advance, errors} = await prepare(page,baseURL,touch);
      const audio = () => page.evaluate(() => Reflect.get(window,'readings'));
      const save = () => page.evaluate(() => JSON.parse(localStorage['kagehama:drag-lab:v3']));
      await click('#race');
      expect(await audio()).toMatchObject({voices:0,state:'off'});
      await click('#sound');
      await expect.poll(async () => (await audio()).state).toBe('running');
      await action();
      await advance(2600);
      await action();
      await advance(2440);
      await action();
      await advance(300);
      expect((await audio()).voices).toBe(3);
      expect((await audio()).peak).toBeGreaterThan(0);
      await click('#sound');
      await expect.poll(async () => (await audio()).state).toBe('closed');
      await advance(12000);
      await page.evaluate(() => window.dispatchEvent(new Event('blur')));
      await expect(page.locator('#result')).toBeHidden();
      await expect(page.locator('#call')).toHaveText('Run interrupted');
      expect((await save()).last).toBeNull();
      await action();
      await advance(2600);
      await action();
      await advance(17000);
      await expect(page.locator('#result')).toBeHidden();
      await expect(page.locator('#verb')).toHaveText('Shift up');
      await advance(12400);
      await expect(page.locator('#margin')).toHaveText('13.265');
      await expect(page.locator('#skip')).toBeVisible();
      await action();
      await click('#skip');
      await page.reload();
      expect(await save()).toMatchObject({cash:7000,last:{id:1,total:29380,rival:16115,claimed:true}});
      expect(errors).toEqual([]);
    });
  });
}

for (const touch of [false,true]) {
  test.describe(touch ? '360px touch' : 'desktop focus', () => {
    test.use({
      viewport:touch ? {width:360,height:800} : {width:1366,height:800},
      hasTouch:touch, isMobile:touch, reducedMotion:'reduce',
    });

    test('DRAG-005 preview, swap, silent launch, perfect shift, skip and fast rematch', async ({page,baseURL}) => {
      test.setTimeout(60000);
      const {action,advance,errors} = await prepare(page,baseURL,touch);
      const demo = () => page.evaluate(() => JSON.parse(localStorage['kagehama:drag-lab:demo:v3']));
      const fits = async () => {
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      };
      async function activate(selector:string) {
        const node = page.locator(selector);
        if (touch) {
          expect((await node.boundingBox())!.height).toBeGreaterThanOrEqual(44);
          await node.tap();
        } else {
          for (let i=0; i<30 && !await node.evaluate(n=>n===document.activeElement); i++) {
            await page.keyboard.press('Tab');
          }
          await expect(node).toBeFocused();
          expect(await node.evaluate(n=>n.matches(':focus-visible'))).toBe(true);
          await page.keyboard.press('Enter');
        }
      }
      await activate('#profile-link');
      await expect(page.locator('.bay h2')).toHaveText('Akari RZ-T');
      await fits();
      await expect(page.locator('#race')).toBeInViewport({ratio:1});
      await activate('.installed [data-view=tuning]');
      await activate('[data-part=slick]');
      if (!touch) await expect(page.locator('[data-part=slick]')).toBeFocused();
      await expect(page.locator('.compare b')).toHaveText(['Stock','Track Semi-Slicks']);
      await expect(page.locator('[data-slot=tires].fitted')).toContainText('Stock');
      await expect(page.locator('.quote td.better').first()).toHaveAttribute('data-delta','−0.700 s');
      expect((await demo()).garage['rz-t'].fitted).toEqual({});
      await fits();
      await activate('#fit');
      if (!touch) await expect(page.locator('[data-part=slick]')).toBeFocused();
      await expect(page.locator('[data-part=slick]')).toContainText('Fitted');
      await activate('.quote [data-view=garage]');
      await expect(page.locator('.parts')).toContainText('Track Semi-Slicks');
      await activate('#race');
      await expect(page.locator('#motion')).toHaveAttribute('aria-pressed','true');
      await expect(page.locator('#sound')).toHaveAttribute('aria-pressed','false');
      if (!touch) await expect(page.locator('#action')).toBeFocused();
      await action();
      await advance(1850);
      await expect(page.locator('#lights .on')).toHaveCount(3);
      await expect(page.locator('#action')).toBeInViewport({ratio:1});
      await advance(750);
      await action();
      for (const ms of [3040,2480,3705]) {
        await advance(ms);
        await expect(page.locator('#call')).toHaveText('Shift!');
        const cue = await page.locator('#signal').boundingBox();
        const canvas = await page.locator('canvas').boundingBox();
        // Keep the cue above the timing sign (y=118) and both lanes.
        expect(cue!.y + cue!.height).toBeLessThan(canvas!.y + 118/270*canvas!.height);
        await action();
        await expect(page.locator('#call')).toHaveText('Perfect');
        expect(await page.locator('#call').evaluate(node => getComputedStyle(node,'::before').content)).toContain('✓');
      }
      await advance(1500);
      await expect(page.locator('#skip')).toBeVisible();
      if (touch) await activate('#skip');
      else await page.keyboard.press('Escape');
      await expect(page.locator('#total')).toHaveText('10.800');
      await expect(page.locator('#verdict')).toHaveText('You win');
      await expect(page.locator('#margin')).toHaveText('1.180');
      await expect(page.locator('#rematch')).toBeInViewport({ratio:1});
      if (!touch) await expect(page.locator('#rematch')).toBeFocused();
      await fits();
      expect(await demo()).toMatchObject({cash:0,last:{claimed:false}});
      await activate('#rematch');
      await expect(page.locator('#call')).toHaveText('Get ready');
      expect(await demo()).toMatchObject({cash:15000,last:{id:1,claimed:true}});
      await activate('#leave');
      await page.reload();
      await expect(page.locator('[data-claim]')).toHaveCount(0);
      await expect(page.locator('#balance')).toHaveText('¥15,000');
      await expect(page.locator('.parts')).toContainText('Track Semi-Slicks');
      expect(errors).toEqual([]);
    });
  });
}

test('DRAG-005 opens the DRAG-004 pending receipt and settles once', async ({page,baseURL}) => {
  const {click,errors} = await prepare(page,baseURL,false);
  await page.addInitScript(old=>{
    if (location.search === '?demo=1' && !localStorage['kagehama:drag-lab:demo:v2']) {
      localStorage['kagehama:drag-lab:demo:v2']=old;
    }
  },JSON.stringify(previousDemo));
  await click('#profile-link');
  await expect(page.locator('[data-claim]')).toBeVisible();
  expect(await page.evaluate(()=>JSON.parse(localStorage['kagehama:drag-lab:demo:v3']))).toEqual(previousDemo);
  await click('[data-claim]');
  await page.reload();
  await expect(page.locator('[data-claim]')).toHaveCount(0);
  await expect(page.locator('#balance')).toHaveText('¥15,000');
  expect(errors).toEqual([]);
});
