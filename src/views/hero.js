import { reelShots } from '../data/studio.js';
import { arrow } from './layout.js';

function numberWheels() {
  return Array.from(
    { length: 3 },
    () =>
      `<span class="digit-mask"><span class="digit-reel">${Array.from({ length: 11 }, (_, n) => `<span>${n % 10}</span>`).join('')}</span></span>`
  ).join('');
}
export function hero() {
  const cards = [...reelShots, ...reelShots]
    .map(
      ([shot, label], i) => `
    <span class="film-card" data-shot="${shot}" style="--offset:${i - 5}" aria-hidden="true">
      <img src="/reel/${shot}-small.webp" width="200" height="310" alt="" draggable="false" decoding="async"${i > 6 ? ' loading="lazy"' : ''}>
      <span class="shot-label">${label}</span>
    </span>`
    )
    .join('');
  return `<section class="reel-cover" id="hero-root" aria-labelledby="hero-title" data-header="sky">
    <picture class="sky-picture"><source media="(max-width: 650px)" srcset="/reel/sky-mobile.avif"><img src="/reel/sky.avif" width="1600" height="1000" fetchpriority="high" alt=""></picture>
    <div class="sky-shade"></div>
    <div class="sky-flecks" aria-hidden="true">${Array.from({ length: 13 }, (_, i) => `<i style="--x:${(i * 47 + 7) % 99}%;--y:${(i * 31 + 12) % 89}%;--i:${i}"></i>`).join('')}</div>
    <button type="button" class="reel-field" aria-label="Play the Solonova studio reel" aria-haspopup="dialog" aria-controls="studio-film" disabled>
      <span class="film-track">${cards}</span><span class="reel-cursor mono" aria-hidden="true">Play</span>
    </button>
    <div class="reel-intro" aria-hidden="true"><span class="intro-monogram">Solo.</span><span class="intro-meter"><small>Studio reel</small><b>${numberWheels()}</b><i>%</i></span></div>
    <button class="skip-intro mono" type="button" hidden>Skip intro</button>
    <div class="reel-bottom"><div><h1 id="hero-title">Websites with a <em>point of view.</em></h1>
      <p>Independent web design and development by Ben.<br>Brand sites, storefronts, and digital products.</p></div>
      <div class="reel-actions"><a href="#work" class="action light">Explore the work ${arrow()}</a><a href="#contact" class="action outline">Start a project</a></div></div>
    <dialog class="film-viewer" id="studio-film" aria-labelledby="film-heading"><div class="film-view-head"><h2 id="film-heading">Studio reel</h2><button type="button" data-close>Close ×</button></div>
    <video controls playsinline preload="none" aria-label="Solonova studio film, a silent montage of studio artwork and website concepts"></video>
    <div class="film-view-foot mono"><p>Solonova Studio · Silent film</p><button type="button" data-replay>Replay opening ↺</button></div></dialog>
  </section>`;
}
