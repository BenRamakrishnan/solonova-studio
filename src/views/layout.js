export const markPath = 'M36 8C30 4 18 6 11 12C5 17 6 21 11 22C16 23 28 16 34 17C41 18 40 25 34 31C26 39 13 42 7 37M33 10C28 8 19 10 13 15C10 17 10 19 13 19C18 19 26 14 33 14C42 14 45 19 42 26M9 34C14 37 25 33 31 28C34 25 34 23 31 23C26 23 18 29 11 29C3 29 1 24 3 18';
export const mark = `<svg class="studio-mark" viewBox="0 0 46 46" fill="none" aria-hidden="true"><path d="${markPath}" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const paths = {
  forward: 'M4 12h15m-6-6 6 6-6 6',
  diagonal: 'M5 19 18 6M6 6h12v12',
  back: 'M20 12H5m6-6-6 6 6 6',
  down: 'M12 4v15m-6-6 6 6 6-6',
  up: 'M12 20V5m-6 6 6-6 6 6'
};
export function arrow(direction = 'diagonal') {
  return `<svg class="arrow" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="${paths[direction]}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

export function navigation(base) {
  const links = `<a href="${base}#work">Work</a><a href="${base}#studio">Studio</a><a href="${base}#calculator">Estimate</a>`;
  return `<header class="site-header">
    <nav class="frame nav-bar" aria-label="Main navigation">
      <a href="${base || '#top'}" class="signature" aria-label="Solonova Studio home">${mark}<span>Solonova Studio</span></a>
      <div class="wide-nav">${links}</div>
      <a class="nav-contact" href="${base}#contact">Start a project ${arrow()}</a>
      <details class="small-nav">
        <summary aria-label="Navigation menu"><span class="hamburger" aria-hidden="true"></span><span>Menu</span></summary>
        <div class="small-nav-links">${links}<a href="${base}#contact">Start a project ${arrow()}</a></div>
      </details>
    </nav>
  </header>`;
}

export function footer(base) {
  return `<footer class="site-footer"><div class="frame footer-line">
    <a class="signature" href="${base || '#top'}" aria-label="Solonova Studio home">${mark}<span>Solonova Studio</span></a>
    <small>Independent design &amp; development</small>
    <a class="text-link" href="#top">Back to top ${arrow('up')}</a>
  </div></footer>`;
}
