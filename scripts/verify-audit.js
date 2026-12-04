import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import postcss from 'postcss';
import { entries } from '../config/pages.js';
import { archive, studyPath } from '../src/data/projects.js';
import { normalizeSiteUrl } from '../config/site.js';

const dist = path.resolve('dist');
const site = new URL(normalizeSiteUrl(process.env.SITE_URL || undefined));
const assets = new Set();
const pages = new Map();

function localPath(url) {
  assert.ok(url.pathname.startsWith(site.pathname), `URL stays within the Pages subpath: ${url}`);
  const relative = decodeURIComponent(url.pathname.slice(site.pathname.length));
  const file = path.resolve(dist, url.pathname.endsWith('/') ? relative + 'index.html' : relative);
  assert.ok(file.startsWith(dist + path.sep), 'resource stays inside the build directory');
  return file;
}
function pageContent(url) {
  const file = localPath(url);
  if (!pages.has(file)) pages.set(file, readFileSync(file, 'utf8'));
  return pages.get(file);
}
function verifyResource(reference, base) {
  const url = new URL(reference, base);
  if (url.origin !== site.origin) return;
  const file = localPath(url);
  if (url.hash && file.endsWith('.html')) {
    assert.ok(pageContent(url).includes(`id="${decodeURIComponent(url.hash.slice(1))}"`), `anchor has a target: ${url}`);
  }
  if (assets.has(file)) return;
  assert.ok(statSync(file).isFile(), `public file exists: ${reference}`);
  assets.add(file);
  if (file.endsWith('.css')) {
    const css = postcss.parse(readFileSync(file, 'utf8'), { from: file });
    css.walkDecls(declaration => {
      for (const match of declaration.value.matchAll(/url\((['"]?)([^)'"]+)\1\)/g)) verifyResource(match[2], url);
    });
  }
}
const sitemap = readFileSync(path.join(dist, 'sitemap.xml'), 'utf8');
const discovery = readFileSync(path.join(dist, 'llms.txt'), 'utf8');
const routes = [
  { path: '', type: 'ProfessionalService' },
  { path: 'work/', type: 'CollectionPage' },
  { path: 'services/', type: 'WebPage' },
  ...archive.map(project => ({ path:studyPath(project), type:'CreativeWork', project }))
];
assert.deepEqual(routes.map(route => route.path + 'index.html'), entries);
for (const {path: route, type, project} of routes) {
  const url = new URL(route, site);
  const html = pageContent(url);
  const image = new URL(project ? project.image : 'og-image.jpg', site).href;
  assert.ok(!/__(?:PAGE|SITE|BUILD|SOCIAL|STUDY)_[A-Z_]+__/.test(html), 'template placeholders resolve');
  assert.equal(html.match(/<link rel="canonical" href="([^"]+)"/)?.[1], url.href);
  assert.equal(html.match(/<meta property="og:url" content="([^"]+)"/)?.[1], url.href);
  assert.equal(html.match(/<meta property="og:image" content="([^"]+)"/)?.[1], image);
  assert.equal(html.match(/<meta name="twitter:image" content="([^"]+)"/)?.[1], image);
  assert.equal(html.match(/<h1\b/g)?.length, 1);
  assert.ok(sitemap.includes(`<loc>${url.href}</loc>`));
  assert.ok(discovery.includes(url.href));
  const schema = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1]);
  assert.equal(schema.url, url.href);
  assert.equal(schema['@type'], type);
  if (project) assert.equal(schema.name, project.displayTitle);
  if (process.env.GITHUB_SHA) assert.ok(html.includes(`name="build-revision" content="${process.env.GITHUB_SHA}"`));
  verifyResource(image, url);
  for (const match of html.matchAll(/\s(?:src|href)="([^"]+)"/g)) verifyResource(match[1], url);
  for (const match of html.matchAll(/\ssrcset="([^"]+)"/g)) {
    for (const entry of match[1].split(',')) verifyResource(entry.trim().split(/\s+/)[0], url);
  }
}
const films = ['reel/studio-film.mp4','reel/portrait-wall.mp4',...archive.map(p=>'showcase/'+p.slug+'-film.mp4')];
for (const clip of films) {
  const resource = new URL(clip, site);
  verifyResource(resource, site);
  assert.equal(readFileSync(localPath(resource)).subarray(4,8).toString(), 'ftyp');
}
for (const file of assets) {
  if (file.endsWith('.webp')) {
    const bytes = readFileSync(file);
    assert.equal(bytes.subarray(0, 4).toString(), 'RIFF');
    assert.equal(bytes.subarray(8, 12).toString(), 'WEBP');
  }
}
assert.equal(readFileSync(path.join(dist, 'og-image.jpg')).subarray(0, 3).toString('hex'), 'ffd8ff');
assert.ok(readFileSync(path.join(dist, 'robots.txt'), 'utf8').includes(new URL('sitemap.xml', site).href));
for (const name of readdirSync('src/styles').filter(name => name.endsWith('.css'))) {
  postcss.parse(readFileSync(path.join('src/styles', name), 'utf8'), { from: name });
}
console.log(`Verified ${pages.size} static pages, ${assets.size} linked files, anchors, responsive image sources, metadata and discovery documents.`);
