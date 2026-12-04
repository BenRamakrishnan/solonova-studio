import { reelShots } from '../data/studio.js';
import { arrow } from './layout.js';

export function hero() {
  const cards = [...reelShots, ...reelShots]
    .map(
      (
        [shot, label],
        i
      ) => `<div class="film-card" data-shot="${shot}" style="--slot:${i};--offset:${i - 5}" aria-hidden="true">
    <img src="/reel/${shot}-small.webp" width="200" height="310" alt="" draggable="false" decoding="async"${i > 6 ? ' loading="lazy"' : ''}><span>${label}</span></div>`
    )
    .join('');
  return `<section class="reel-cover" id="hero-root" aria-labelledby="hero-title" data-header="sky">
    <picture class="sky-picture"><source media="(max-width: 650px)" srcset="/reel/sky-mobile.avif"><img src="/reel/sky.avif" width="1600" height="1000" fetchpriority="high" alt=""></picture>
    <div class="sky-shade"></div>
    <div class="reel-field" aria-hidden="true"><div class="film-track">${cards}</div><span class="reel-cursor mono">Play</span></div>
    <div class="reel-intro" aria-hidden="true"><span class="intro-monogram">Solo.</span><span class="intro-meter"><small>Studio reel</small><b>000</b><i>%</i></span></div>
    <button class="skip-intro mono" type="button" hidden>Skip intro</button>
    <div class="reel-bottom"><div><h1 id="hero-title">Websites with a <em>point of view.</em></h1>
      <p>Independent web design and development by Ben.<br>Brand sites, storefronts, and digital products.</p></div>
      <div class="reel-actions"><a href="#work" class="action light">Explore the work ${arrow()}</a><a href="#contact" class="action outline">Start a project</a></div></div>
    <button class="reel-pause mono" type="button" aria-pressed="false" hidden>Pause motion</button>
    <button class="reel-play mono" type="button" hidden><span aria-hidden="true">▶</span> Play reel</button>
    <dialog class="film-viewer" aria-labelledby="film-heading"><div class="film-view-head"><h2 id="film-heading">Studio reel</h2><button type="button" data-close>Close ×</button></div>
    <video controls playsinline preload="none" aria-label="Solonova studio film, a silent montage of studio artwork and website concepts"></video>
    <div class="film-view-foot mono"><p>Solonova Studio · Silent film</p><button type="button" data-replay>Replay opening ↺</button></div></dialog>
  </section>`;
}
