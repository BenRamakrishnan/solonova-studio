import assert from 'node:assert/strict';
import { withBrowser } from './helpers/browser.js';
import { withSitePreview } from './helpers/site-preview.js';
import { archive, studyPath } from '../src/data/projects.js';

await withSitePreview(base =>
  withBrowser(async browser => {
    const page = await browser.newPage();
    const failures = [];
    page.on('pageerror', error => failures.push(error.message));
    page.on('response', response => {
      if (response.status() >= 400) failures.push(response.status() + ' ' + response.url());
    });
    await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    async function inspectImages() {
      await page.$$eval('img', async images => {
        const visible = images.filter(
          image => image.getClientRects().length && image.checkVisibility({ visibilityProperty: true })
        );
        await Promise.all(
          visible.map(async image => {
            image.loading = 'eager';
            await image.decode();
            if (!image.naturalWidth) throw Error(image.currentSrc);
          })
        );
      });
    }

    await page.goto(base.href);
    await inspectImages();
    assert.equal(await page.$$eval('.work-list [data-study]', list => list.length), 5);
    const galleryStudy = await page.$eval('[data-study="strata"] a', a => a.href);
    await page.goto(galleryStudy);
    await page.waitForSelector('.study-viewer[open]');
    assert.equal(await page.$eval('#viewer-title', el => el.textContent), 'Strata Architects');
    await page.click('[data-details]');
    assert.ok(await page.$eval('.viewer-caption', el => !el.hidden && el.textContent.trim().length > 0));
    await page.click('[data-next]');
    assert.match(await page.$eval('#viewer-title', el => el.textContent), /Velour/);
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !document.querySelector('.study-viewer').open);
    assert.equal(await page.evaluate(() => document.activeElement.dataset.entry), 'velour');
    assert.equal(new URL(page.url()).searchParams.has('p'), false);
    await page.click('[data-filter="ecom"]');
    assert.deepEqual(
      await page.$$eval('[data-entry]:not([hidden])', list => list.map(el => el.dataset.entry)),
      ['velour']
    );
    await page.click('[data-filter="all"]');
    assert.equal(await page.$$eval('[data-entry]:not([hidden])', list => list.length), archive.length);
    await page.focus('[data-entry="carepulse"]');
    await page.keyboard.press('Enter');
    assert.match(await page.$eval('#viewer-title', el => el.textContent), /CarePulse/);
    await page.keyboard.press('ArrowRight');
    assert.equal(await page.$eval('#viewer-title', el => el.textContent), archive[0].displayTitle);
    await page.keyboard.press('Escape');
    await page.goto(new URL('services/', base).href);
    assert.equal(await page.$$eval('.atlas-chapter', els => els.length), 5);
    await page.click('.atlas-index a[href="#websites"]');
    assert.equal(new URL(page.url()).hash, '#websites');
    await inspectImages();
    for (const [index, project] of archive.entries()) {
      const response = await page.goto(new URL(studyPath(project), base).href);
      assert.equal(response.status(), 200);
      assert.equal(await page.$eval('h1', el => el.textContent), project.displayTitle);
      assert.equal(
        await page.$eval('.next-study', el => el.href),
        new URL(studyPath(archive[(index + 1) % archive.length]), base).href
      );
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
    await page.click('#calculator > summary');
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
    assert.ok(await page.$('#contact a[href^="mailto:"]'));
    assert.ok(await page.$('noscript'));
    await page.goto(new URL('work/', base).href);
    assert.equal(await page.$$eval('.index-list a[data-entry]', nodes => nodes.length), archive.length);
    await Promise.all([page.waitForNavigation(), page.click('[data-entry="strata"]')]);
    assert.equal(await page.$eval('h1', el => el.textContent), 'Strata Architects');
    const servicesResponse = await page.goto(new URL('services/#commerce', base).href);
    assert.equal(servicesResponse.status(), 200);
    assert.match(await page.$eval('#commerce h2', el => el.textContent), /Commerce/);
    assert.deepEqual(failures, []);
    console.log(
      'Six studies, gallery and viewer, filters, service chapters, media, booking and script-free navigation passed.'
    );
  })
);
