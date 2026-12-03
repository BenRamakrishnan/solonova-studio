import assert from 'node:assert/strict';
import { withBrowser } from './helpers/browser.js';
import { withSitePreview } from './helpers/site-preview.js';

const viewports = [
  [320,568], [320,640], [320,800], [360,640], [360,800], [375,667], [375,812], [390,844],
  [393,852], [414,896], [430,932], [480,800], [480,900], [540,960], [600,800],
  [700,850], [701,850], [768,1024], [800,900], [801,900], [820,1180], [834,1194], [912,1368],
  [950,900], [951,900], [1024,1366], [1024,768], [1280,800], [1366,768], [1440,900], [1536,864],
  [1600,900], [1920,1080], [2560,1440], [3440,1440], [3840,2160], [1366,600], [1366,1000],
  [1366,1400], [390,600], [390,1000], [568,320], [667,375], [844,390], [932,430]
];

await withSitePreview(base => withBrowser(async browser => {
  const page = await browser.newPage();
  await page.goto(base.href);
  await page.evaluate(() => document.fonts.ready);
  for (const [width, height] of viewports) {
    await page.setViewport({ width, height });
    const result = await page.evaluate(() => {
      const rect = selector => document.querySelector(selector).getBoundingClientRect();
      const nav = rect('.signature');
      const mobile = matchMedia('(max-width: 700px)').matches;
      const controls = rect(mobile ? '.small-nav summary' : '.wide-nav');
      const amount = rect('#calc-total-price');
      const symbol = rect('.currency-symbol');
      const name = document.createRange();
      name.selectNodeContents(document.querySelector('.masthead'));
      return {
        content: document.documentElement.scrollWidth, window: innerWidth,
        navFits: nav.right <= controls.left && controls.right <= innerWidth && controls.height >= 44,
        wordmarkFits: name.getBoundingClientRect().right <= innerWidth,
        feeFits: symbol.right <= amount.left + 1 && amount.right <= rect('.estimate-receipt').right,
        lightsFit: rect('.location').right <= rect('.lights').left && rect('.lights').right <= innerWidth
      };
    });
    assert.ok(result.content <= result.window && result.navFits && result.wordmarkFits && result.feeFits && result.lightsFit,
      `Layout at ${width}×${height}: ${JSON.stringify(result)}`);
  }

  await page.setViewport({ width: 390, height: 844, hasTouch: true, isMobile: true });
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.tap('.small-nav summary');
  assert.equal(await page.$eval('.small-nav', el => el.open), true);
  await page.keyboard.press('Escape');
  assert.equal(await page.$eval('.small-nav', el => el.open), false);
  assert.equal(await page.evaluate(() => document.activeElement.matches('.small-nav summary')), true);
  await page.tap('.small-nav summary');
  await Promise.all([
    page.waitForFunction(() => location.hash === '#studio'),
    page.tap('.small-nav-links a[href="#studio"]')
  ]);
  assert.equal(new URL(page.url()).hash, '#studio');
  assert.equal(await page.$eval('.small-nav', el => el.open), false);
  await page.tap('.steps li:nth-child(2) summary');
  assert.equal(await page.$eval('.steps li:nth-child(2) details', el => el.open), true);

  await page.setViewport({ width: 1440, height: 900, hasTouch: false, isMobile: false });
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'no-preference' }]);
  await page.goto(base.href);
  await page.focus('input[value="ember"]');
  await page.keyboard.press('ArrowRight');
  assert.equal(await page.$eval('input[value="iris"]', el => el.checked), true);
  assert.notEqual(await page.$eval('.orbit-sculpture', el => getComputedStyle(el).filter), 'none');
  const center = await page.$eval('.orbit-stage', el => {
    const rect = el.getBoundingClientRect();
    return { x: rect.x + rect.width * .76, y: rect.y + rect.height * .27 };
  });
  await page.mouse.move(center.x, center.y);
  await page.waitForFunction(() => parseFloat(document.querySelector('.orbit-plane').style.getPropertyValue('--tilt-y')) > 0);
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.waitForFunction(() => !document.querySelector('.orbit-plane').style.getPropertyValue('--tilt-y'));
  await page.mouse.move(center.x + 10, center.y + 10);
  assert.equal(await page.$eval('.orbit-plane', el => el.style.getPropertyValue('--tilt-x')), '');

  for (const [width, height] of [[320,568], [700,850], [820,1180], [1440,900]]) {
    await page.setViewport({ width, height });
    await page.goto(new URL('work/velour/', base).href);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  }
  console.log(`${viewports.length} layouts, study reflow, mobile navigation, keyboard lights, pointer tilt and reduced motion passed.`);
}));
