import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { withBrowser } from './helpers/browser.js';

// Uppercase S from the studio’s licensed Instrument Serif display face.
const letter =
  'M184-9Q164-9 139.5-5Q115-1 93.5 5Q72 11 60 18Q53 22 49.5 26.5Q46 31 46 42L41 199Q41 219 54 219Q65 219 69 201L78 163Q112 20 205 20Q255 20 284.5 53.5Q314 87 314 148Q314 207 283.5 258Q253 309 186 359Q112 412 78 461.5Q44 511 44 567Q44 641 95.5 685.5Q147 730 227 730Q257 730 285 723Q313 716 331 703Q337 699 340.5 694Q344 689 344 681L347 530Q347 513 334 513Q325 513 321 527L314 552Q292 629 268.5 664.5Q245 700 201 700Q158 700 132.5 672Q107 644 107 593Q107 550 135 511Q163 472 233 416Q308 355 342.5 298.5Q377 242 377 178Q377 122 352 80Q327 38 283.5 14.5Q240-9 184-9Z';
const directory = 'public/brand';
await mkdir(directory, { recursive: true });
function icon(ink, dot, background = '') {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><title>Solonova Studio</title>${background ? `<rect width="64" height="64" rx="11" fill="${background}"/>` : ''}
  <path d="${letter}" transform="translate(14 52) scale(.056 -.056)" fill="${ink}"/>
  <circle cx="44.5" cy="49.2" r="3.25" fill="${dot}"/></svg>`;
}
const signature = icon('#fffbff', '#ff72ad', '#191630');
await writeFile(directory + '/solonova-brand-icon.svg', signature);
await copyFile(directory + '/solonova-brand-icon.svg', 'public/favicon.svg');
await copyFile('public/favicon.svg', 'solonova-brand-icon.svg');
await writeFile(directory + '/solonova-icon-transparent.svg', icon('#191630', '#b62e67'));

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
  for (const size of [256, 512, 1024])
    await exportMark(signature, `solonova-brand-icon-${size}.png`, size, size !== 256);
  await exportMark(icon('#fff', '#fff'), 'solonova-mark-white-transparent-1024.png', 1024);
  const shots = ['camera', 'direction', 'strata', 'silver', 'studio', 'object', 'velour', 'stone', 'lumina'];
  const [serif, italic, geist, sky, ...stills] = await Promise.all([
    ...['instrument-serif-latin', 'instrument-serif-italic-latin', 'geist-latin'].map(name =>
      dataUrl('public/fonts/' + name + '.woff2', 'font/woff2')
    ),
    dataUrl('public/reel/sky.avif', 'image/avif'),
    ...shots.map(shot => dataUrl('public/reel/' + shot + '-small.webp', 'image/webp'))
  ]);
  await page.setViewport({ width: 1200, height: 630 });
  await page.setContent(`<!doctype html><meta charset="utf-8"><style>
    @font-face{font-family:Serif;src:url("${serif}")}@font-face{font-family:Serif;src:url("${italic}");font-style:italic}@font-face{font-family:Geist;src:url("${geist}")}
    *{box-sizing:border-box}body{margin:0;color:#fff;font-family:Geist,sans-serif}
    main{position:relative;isolation:isolate;height:630px;overflow:hidden;background:linear-gradient(0deg,#22122585,transparent 45%,#211a361b),url("${sky}") center 51%/cover}
    header{padding:26px 38px;display:flex;justify-content:space-between;align-items:center}header strong{font:39px/1 Serif;letter-spacing:-.045em}header span{font:14px Geist}
    .wall{position:absolute;top:43%;inset-inline:0;display:flex;gap:17px;justify-content:center;align-items:center;transform:translateY(-50%)}
    img{display:block;flex:0 0 auto;width:134px;height:215px;object-fit:cover;border-radius:8px;transform:scale(var(--scale)) perspective(500px) rotateY(var(--turn))}
    h1{font:normal 77px/.94 Serif;letter-spacing:-.045em;position:absolute;bottom:38px;left:38px;margin:0;width:900px}
  </style><main><header><strong>Solonova Studio.</strong><span>Independent web design &amp; development</span></header>
  <div class="wall">${stills.map((source, i) => `<img src="${source}" style="--scale:${1 + Math.abs(i - 4) ** 2 * 0.016};--turn:${(4 - i) * 6}deg" alt="">`).join('')}</div><h1>Websites with a <em>point of view.</em></h1></main>`);
  await page.evaluate(async () => {
    await globalThis.document.fonts.ready;
    await Promise.all([...globalThis.document.images].map(image => image.decode()));
  });
  await page.screenshot({ path: 'public/og-image.jpg', type: 'jpeg', quality: 87 });
});
console.log('Exported the studio monogram, favicons and social preview.');
