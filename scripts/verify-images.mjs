import assert from 'node:assert/strict';
import { withBrowser } from './helpers/browser.js';
import { withSitePreview } from './helpers/site-preview.js';
import { archive, studyPath } from '../src/data/projects.js';

await withSitePreview(base => withBrowser(async browser => {
  const page = await browser.newPage();
  const failures = [];
  page.on('pageerror', error => failures.push(error.message));
  page.on('response', response => {
    if (response.status() >= 400) failures.push(response.status() + ' ' + response.url());
  });
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  async function inspectImages() {
    await page.$$eval('img', async images => {
      for (const image of images) {
        image.scrollIntoView({ behavior: 'instant', block: 'center' });
        await image.decode();
        if (!image.naturalWidth) throw Error(image.currentSrc);
      }
    });
  }
  await page.goto(base.href);
  await inspectImages();
  await page.select('#work-filter', 'ecom');
  assert.deepEqual(await page.$$eval('[data-study]:not([hidden])', list => list.map(el => el.dataset.study)), ['velour']);
  await page.select('#work-filter', 'all');
  assert.equal(await page.$$eval('[data-study]:not([hidden])', list => list.length), archive.length);

  for (const [index, project] of archive.entries()) {
    const response = await page.goto(new URL(studyPath(project), base).href);
    assert.equal(response.status(), 200);
    assert.equal(await page.$eval('h1', el => el.textContent), project.displayTitle);
    assert.equal(await page.$eval('.next-study', el => el.href), new URL(studyPath(archive[(index + 1) % archive.length]), base).href);
    await inspectImages();
    if (project.cover) assert.ok(await page.$('.case-summary a[href="#interface"]'));
    const original = await page.$eval('a[href$=".jpg"]', link => link.href);
    assert.equal((await fetch(original)).status, 200);
  }
  await Promise.all([page.waitForNavigation(), page.click('.case-brief .action')]);
  const value = selector => page.$eval(selector, el => el.value);
  const price = () => page.$eval('#calc-total-price', el => el.textContent);
  const brief = '#contact-message';
  assert.match(await value(brief), /CarePulse/);
  await page.click('#inquiry-form button[type="submit"]');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'contact-name');
  assert.equal(await page.$$eval('[aria-invalid="true"]', items => items.length), 2);
  await page.type('#contact-name', 'Preview visitor');
  await page.type('#contact-email', 'preview@example.com');
  await page.click(brief);
  await page.keyboard.press('End');
  await page.type(brief, ' Keep the existing catalog.');
  assert.equal(await price(), '31,500');
  await page.select('#calc-type', '54000');
  await page.click('[data-priority]');
  assert.equal(await price(), '61,000');
  await page.click('#calc-lock-in-btn');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'contact-name');
  assert.match(await value(brief), /6 business days \(priority\)/);
  assert.match(await value(brief), /Keep the existing catalog/);
  await page.select('#calc-type', '14999');
  await page.focus('#calc-pages');
  await page.keyboard.press('Home');
  assert.equal(await page.$eval('[data-priority]', el => el.disabled), true);
  assert.equal(await price(), '14,999');
  await page.click('#calc-lock-in-btn');
  const updated = await value(brief);
  assert.equal(updated.match(/Project scope/g).length, 1);
  assert.match(updated, /CarePulse/);
  assert.match(updated, /Keep the existing catalog/);
  assert.equal(await value('#contact-budget'), '15k-25k');
  const pages = (await browser.pages()).length;
  await page.click('#inquiry-form button[type="submit"]');
  const draft = new URL(await page.$eval('#form-feedback a', el => el.href));
  assert.equal(draft.hostname, 'wa.me');
  assert.ok(draft.searchParams.get('text').includes(updated));
  assert.equal((await browser.pages()).length, pages);
  await page.select('#contact-timeline', 'flexible');
  assert.equal(await page.$eval('#form-feedback', el => el.hidden), true);

  await page.setJavaScriptEnabled(false);
  await page.goto(base.href);
  assert.equal(await page.$$eval('.work-list article a', nodes => nodes.length), 6);
  assert.ok(await page.$('#contact a[href^="mailto:"]'));
  assert.ok(await page.$('noscript'));
  await Promise.all([page.waitForNavigation(), page.click('[data-study="strata"] a')]);
  assert.equal(await page.$eval('h1', el => el.textContent), 'Strata Architects');
  assert.deepEqual(failures, []);
  console.log('All six studies, images, filters, estimator, editable draft and script-free navigation passed.');
}));
