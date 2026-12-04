import { archive, studyPath } from '../data/projects.js';
import { services } from '../data/studio.js';
import { studioContact } from '../utils/contact.js';

const paths = {
  diagonal: 'M5 19 18 6M6 6h12v12',
  forward: 'M4 12h15m-6-6 6 6-6 6',
  down: 'M12 4v15m-6-6 6 6 6-6',
  back: 'M20 12H5m6-6-6 6 6 6',
  up: 'M12 20V5m-6 6 6-6 6 6'
};
export function arrow(direction = 'diagonal') {
  return `<svg class="arrow" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="${paths[direction]}" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}
function destinations(base) {
  return [
    ['Work', base + 'work/', 'Six concept studies'],
    ['Services', base + 'services/', 'Five disciplines'],
    ['Approach', base + '#process', 'How I work'],
    ['Why Solonova', base + '#why', 'The studio'],
    ['Contact', base + '#contact', 'Start a project']
  ];
}
export function navigation(base, page) {
  const links = destinations(base);
  const thumbs = [...archive, ...archive, ...archive]
    .map(
      p =>
        `<img src="${base || './'}showcase/${p.slug}-motion.webp" width="220" height="124" loading="lazy" decoding="async" alt="">`
    )
    .join('');
  return `<header class="site-header" data-tone="${page === 'home' ? 'sky' : ['archive', 'study'].includes(page) ? 'dark' : 'light'}"><nav class="nav-bar" aria-label="Main navigation">
    <a href="${base || '#top'}" class="signature">Solonova Studio<span>.</span></a>
    <div class="wide-nav">${links
      .slice(0, 4)
      .map(([label, url]) => `<a href="${url}">${label}</a>`)
      .join('')}</div>
    <a class="nav-contact" href="${base}#contact">Start a project</a>
    <button type="button" class="menu-button mono" aria-controls="site-menu" aria-expanded="false" hidden><i aria-hidden="true"></i> Menu</button>
    <noscript><a class="menu-fallback" href="${base}work/">Portfolio</a></noscript>
  </nav></header>
  <dialog id="site-menu" class="menu-sheet" aria-label="Studio menu"><div class="menu-top"><a class="signature" href="${base || '#top'}">Solonova Studio.</a><button class="menu-close mono" type="button" data-close>× Close</button></div>
    <div class="menu-frames" aria-hidden="true">${thumbs}</div><nav aria-label="Full navigation" class="menu-list">${links.map(([label, url, note]) => `<a href="${url}"><small class="mono">${note}</small><span>${label}</span>${arrow()}</a>`).join('')}</nav>
    <div class="menu-foot"><a href="mailto:${studioContact.email}">${studioContact.email}</a><label class="menu-preference"><input type="checkbox" data-motion-preference> Reduce animation</label><span>India · Worldwide</span></div></dialog>`;
}
export function footer(base, dark = false) {
  const links = destinations(base);
  return `<footer class="site-footer ${dark ? 'footer-dark' : ''}" data-header="${dark ? 'dark' : 'light'}"><div class="frame">
    <div class="footer-cols"><div class="footer-about"><a class="signature" href="${base || '#top'}">Solonova Studio.</a><p>Independent web design and development by Ben, based in India and working worldwide.</p></div>
    <nav aria-label="Footer navigation"><h2>Navigate</h2>${links.map(([name, url]) => `<a href="${url}">${name}</a>`).join('')}</nav>
    <div><h2>Services</h2>${services.map(s => `<a href="${base}services/#${s.id}">${s.label}</a>`).join('')}</div>
    <div><h2>Portfolio</h2>${archive.map(p => `<a href="${base}${studyPath(p)}">${p.displayTitle}</a>`).join('')}</div>
    <div><h2>Contact</h2><a href="mailto:${studioContact.email}">${studioContact.email}</a><a href="${base}#calculator">Project estimate</a><a href="${base}#inquiry">Write a brief</a></div></div>
    <img class="footer-word" src="/brand/solonova-word.svg" width="1000" height="134" alt="" loading="lazy" decoding="async"><div class="footer-end mono"><span>© Solonova Studio</span><span>India · Worldwide</span><a href="#top">Back to top ↑</a></div></div></footer>`;
}
export function ticker(reverse = false, background = false) {
  if (background)
    return `<div class="ticker rail-graphic ${reverse ? 'reverse' : ''}" aria-hidden="true"><div>${Array.from({ length: 4 }, () => '<img src="/brand/service-ribbon.svg" width="1290" height="65" alt="" loading="lazy" decoding="async">').join('')}</div></div>`;
  const content =
    'Brand sites <i>✶</i> Commerce <i>✶</i> Web apps <i>✶</i> Art direction <i>✶</i> Development <i>✶</i> ';
  return `<div class="ticker ${reverse ? 'reverse' : ''}" aria-hidden="true"><div>${Array.from({ length: 4 }, () => `<span>${content}</span>`).join('')}</div></div>`;
}
