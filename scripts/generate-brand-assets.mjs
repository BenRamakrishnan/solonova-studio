import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { markPath } from '../src/views/layout.js';
import { withBrowser } from './helpers/browser.js';

const directory = 'public/brand';
await mkdir(directory, { recursive: true });

function icon(stroke, background = '') {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
  <title>Solonova Studio</title>${background ? `\n  <rect width="64" height="64" rx="13" fill="${background}"/>` : ''}
  <path d="${markPath}" transform="translate(7 8) scale(1.12)" stroke="${stroke}" stroke-width="3.1" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;
}
const signature = icon('#ff7051', '#261c29');
await writeFile(directory + '/solonova-brand-icon.svg', signature);
await copyFile(directory + '/solonova-brand-icon.svg', 'public/favicon.svg');
await copyFile('public/favicon.svg', 'solonova-brand-icon.svg');
await writeFile(directory + '/solonova-icon-transparent.svg', icon('#261c29'));

async function dataUrl(file, mime) {
  return `data:${mime};base64,${(await readFile(file)).toString('base64')}`;
}

await withBrowser(async browser => {
  const page = await browser.newPage();
  async function exportMark(svg, name, size, rootCopy = true) {
    await page.setViewport({ width: size, height: size });
    await page.setContent(`<style>*{margin:0}svg{display:block;width:100vw;height:100vh}</style>${svg}`);
    await page.screenshot({ path: directory + '/' + name, omitBackground: true });
    if (rootCopy) await copyFile(directory + '/' + name, name);
  }
  for (const size of [256, 512, 1024]) {
    await exportMark(signature, `solonova-brand-icon-${size}.png`, size, size !== 256);
  }
  await exportMark(icon('#ffffff'), 'solonova-mark-white-transparent-1024.png', 1024);

  const [display, body, sculpture] = await Promise.all([
    dataUrl('public/fonts/bricolage-latin.woff2', 'font/woff2'),
    dataUrl('public/fonts/dm-sans-latin.woff2', 'font/woff2'),
    dataUrl('public/art/orbit-740.webp', 'image/webp')
  ]);
  await page.setViewport({ width: 1200, height: 630 });
  await page.setContent(`<!doctype html><style>
    @font-face{font-family:Display;src:url("${display}");font-weight:400 800}
    @font-face{font-family:Body;src:url("${body}");font-weight:400 800}
    *{box-sizing:border-box}body{margin:0;background:#261c29;color:#f7f3e9;overflow:hidden}
    main{position:relative;height:630px;padding:34px 43px}
    header{display:flex;align-items:center;gap:10px;border-bottom:1px solid #655666;padding-bottom:17px;font:650 22px Body}
    svg{width:42px;height:42px}h1{margin:24px 0 0 -.025em;color:#e7d9f0;font:800 215px/.85 Display;letter-spacing:-.075em}
    p{position:absolute;left:45px;bottom:53px;margin:0;font:620 47px/1 Display;letter-spacing:-.04em}
    img{position:absolute;right:78px;top:164px;width:470px;transform:rotate(-9deg)}
    </style><main><header>${icon('#ff7051')}Solonova Studio</header><h1>SOLONOVA</h1><p>Independent web design<br>and development.</p><img src="${sculpture}" alt=""></main>`);
  await page.evaluate(async () => {
    await globalThis.document.fonts.ready;
    await globalThis.document.images[0].decode();
  });
  await page.screenshot({ path: 'public/og-image.jpg', type: 'jpeg', quality: 88 });
});
console.log('Exported the orbital mark, brand icons, and social card.');
