import { arrow } from './layout.js';

const sculptureSizes = '(max-width: 700px) 70vw, (max-width: 950px) 45vw, (max-width: 1600px) 42vw, 704px';

export function hero() {
  return `<section class="cover" id="hero-root" aria-labelledby="studio-title">
    <div class="frame cover-frame">
      <h1 class="masthead" id="studio-title" aria-label="Solonova">SOLONOVA</h1>
      <div class="cover-intro">
        <p class="cover-line">Independent web design<br> and development.</p>
        <p class="cover-description">I’m Ben. I build brand sites, online stores, and web apps, from the first sketch to the final handover.</p>
        <a class="action action-light" href="#work">Explore the work ${arrow('down')}</a>
      </div>
      <figure class="orbit-stage" aria-label="Interactive studio sculpture">
        <div class="orbit-plane"><picture>
          <source type="image/avif" srcset="/art/orbit-420.avif 420w, /art/orbit-620.avif 620w, /art/orbit-1120.avif 1120w" sizes="${sculptureSizes}">
          <img class="orbit-sculpture" src="/art/orbit-740.webp"
          srcset="/art/orbit-420.webp 420w, /art/orbit-740.webp 740w, /art/orbit-1120.webp 1120w"
          sizes="${sculptureSizes}" width="1295" height="1214" fetchpriority="high" alt="A fluted resin ribbon looping twice into a sculptural S." draggable="false"></picture></div>
      </figure>
      <div class="cover-colophon">
        <span class="location">India <span class="coordinate-rule"></span> Worldwide</span>
        <fieldset class="lights"><legend>Studio light</legend>
          <div class="light-options">
            ${[['ember', 'Ember'], ['iris', 'Iris'], ['tide', 'Tide']].map(([id, label], i) => `<label class="light-choice ${id}">
              <input type="radio" name="orbit-light" value="${id}" ${i === 0 ? 'checked' : ''}><span class="chip" aria-hidden="true"></span><span class="light-name">${label}</span>
            </label>`).join('')}
          </div>
        </fieldset>
      </div>
    </div>
  </section>`;
}
