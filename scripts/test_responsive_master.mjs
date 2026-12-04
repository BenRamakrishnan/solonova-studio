import assert from 'node:assert/strict';
import { withBrowser } from './helpers/browser.js';
import { withSitePreview } from './helpers/site-preview.js';

const viewports = [
  [320, 568],
  [320, 640],
  [320, 800],
  [360, 640],
  [360, 800],
  [375, 667],
  [375, 812],
  [390, 844],
  [393, 852],
  [414, 896],
  [430, 932],
  [480, 800],
  [480, 900],
  [540, 960],
  [600, 800],
  [700, 850],
  [701, 850],
  [768, 1024],
  [800, 900],
  [801, 900],
  [820, 1180],
  [834, 1194],
  [912, 1368],
  [950, 900],
  [951, 900],
  [1024, 1366],
  [1024, 768],
  [1280, 800],
  [1366, 768],
  [1440, 900],
  [1536, 864],
  [1600, 900],
  [1920, 1080],
  [2560, 1440],
  [3440, 1440],
  [3840, 2160],
  [1366, 600],
  [1366, 1000],
  [1366, 1400],
  [390, 600],
  [390, 1000],
  [568, 320],
  [667, 375],
  [844, 390],
  [932, 430]
];

await withSitePreview(base =>
  withBrowser(async browser => {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', err => errors.push(err.message));
    const reduce = value => page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value }]);
    await reduce('reduce');
    await page.goto(base.href);
    await page.evaluate(() => document.fonts.ready);
    await page.click('#calculator > summary');
    for (const [width, height] of viewports) {
      await page.setViewport({ width, height });
      const result = await page.evaluate(() => {
        const rect = selector => document.querySelector(selector).getBoundingClientRect();
        const name = rect('.nav-bar .signature'),
          menu = rect('.menu-button');
        const amount = rect('#calc-total-price'),
          symbol = rect('.currency-symbol');
        const cover = rect('.reel-cover'),
          heading = rect('#hero-title'),
          actions = rect('.reel-actions'),
          footer = rect('.footer-word');
        return {
          contentFits: document.documentElement.scrollWidth <= innerWidth,
          navFits: name.right <= menu.left && menu.right <= innerWidth + 1 && menu.height >= 44,
          coverFits:
            heading.left >= 0 && actions.right <= innerWidth + 1 && actions.bottom <= cover.bottom + 1,
          feeFits:
            amount.width > 0 &&
            symbol.right <= amount.left + 1 &&
            amount.right <= rect('.estimate-receipt').right + 1,
          footerFits: footer.width > 0 && footer.left >= -1 && footer.right <= innerWidth + 1
        };
      });
      assert.ok(
        Object.values(result).every(Boolean),
        `Layout at ${width}×${height}: ${JSON.stringify(result)}`
      );
    }
    await page.setViewport({ width: 390, height: 844, hasTouch: true, isMobile: true });
    await page.goto(base.href);
    await page.tap('.menu-button');
    assert.ok(await page.$eval('#site-menu', el => el.open));
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => document.activeElement.matches('.menu-button'));
    await page.tap('.menu-button');
    await page.tap('.menu-list a[href="#process"]');
    await page.waitForFunction(
      () => location.hash === '#process' && !document.querySelector('#site-menu').open
    );
    await page.tap('[data-stage="2"]');
    assert.equal(await page.$eval('.process-notes .current h3', el => el.textContent), 'Create');
    await page.tap('[data-service="2"]');
    assert.match(await page.$eval('[data-service-title]', el => el.textContent), /Commerce/);
    await page.tap('.why-list details:nth-child(3) summary');
    assert.ok(await page.$eval('.why-list details:nth-child(3)', el => el.open));

    await page.setViewport({ width: 1440, height: 900, hasTouch: false, isMobile: false });
    await reduce('no-preference');
    await page.evaluate(() => sessionStorage.removeItem('solonova-film-entry'));
    await page.goto(base.href, { waitUntil: 'domcontentloaded' });
    await page.bringToFront();
    await page.waitForSelector('.menu-button:not([hidden])');
    if (!(await page.$('.intro-active'))) {
      await page.focus('.reel-field');
      await page.keyboard.press('Enter');
      await page.click('[data-replay]');
    }
    await page.waitForSelector('.intro-active');
    assert.equal(await page.$('.paper-canvas'), null);
    assert.equal(await page.$('.reel-play, .reel-pause'), null);
    const skip = await page.$('.skip-intro');
    await skip.focus();
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => !document.querySelector('.intro-active'));
    const firstPose = () => page.$eval('.film-card', el => el.style.transform);
    const initial = await firstPose();
    await page.waitForFunction(
      initial => document.querySelector('.film-card').style.transform !== initial,
      {},
      initial
    );
    await page.click('.menu-button');
    assert.equal(await page.$('#site-menu input[type="checkbox"]'), null);
    await page.keyboard.press('Escape');
    await reduce('reduce');
    await page.waitForSelector('html.motion-paused');
    const stopped = await firstPose();
    await new Promise(resolve => setTimeout(resolve, 160));
    assert.equal(await firstPose(), stopped);
    await reduce('no-preference');
    await page.waitForSelector('html:not(.motion-paused)');
    await page.focus('.reel-field');
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => document.querySelector('.film-viewer video').readyState >= 2);
    assert.ok(
      await page.$eval(
        '.film-viewer video',
        el => el.duration > 10 && el.currentSrc.endsWith('/studio-film.mp4')
      )
    );
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => document.querySelector('.film-viewer video').paused);
    await page.focus('.reel-field');
    await page.keyboard.press('Enter');
    await page.click('[data-replay]');
    assert.ok(await page.$('.intro-active'));
    await page.click('.skip-intro');
    await page.click('[data-service="3"]');
    await page.waitForSelector('.paper-canvas', { visible: true });
    assert.match(await page.$eval('[data-service-title]', el => el.textContent), /Digital products/);
    await page.$eval('#process', el => {
      const r = el.getBoundingClientRect();
      window.scrollTo({ top: r.top + scrollY + (r.height - innerHeight) * 0.77, behavior: 'instant' });
    });
    await page.waitForFunction(
      () => document.querySelector('.stage-key[aria-current="true"]').dataset.stage === '3'
    );
    await reduce('reduce');
    await page.waitForFunction(() => document.querySelector('#process').classList.contains('manual'));
    await page.focus('[data-stage="4"]');
    await page.keyboard.press('Enter');
    assert.equal(await page.$eval('.process-notes .current h3', el => el.textContent), 'Refine');
    for (const [width, height] of [
      [320, 568],
      [700, 850],
      [820, 1180],
      [1440, 900]
    ]) {
      await page.setViewport({ width, height });
      for (const route of ['work/', 'work/velour/', 'services/']) {
        await page.goto(new URL(route, base).href);
        assert.equal(
          await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
          true,
          `${route} fits ${width}px`
        );
      }
    }
    await reduce('no-preference');
    await page.goto(new URL('services/#websites', base).href);
    await page.waitForFunction(() => {
      const scene = document.querySelector('.chapter-on .atlas-scene');
      if (!scene) return false;
      const bounds = scene.getBoundingClientRect();
      return bounds.width === innerWidth && Math.abs(bounds.top) < 2;
    });
    assert.deepEqual(errors, []);
    console.log(
      `${viewports.length} layouts, three page types, menu focus, playing and pausing the film, pinned sequences and reduced motion passed.`
    );
  })
);
