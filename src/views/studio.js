import { arrow, ticker } from './layout.js';
import { processSteps, services } from '../data/studio.js';

const symbols = [
  '<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/>',
  '<circle cx="12" cy="12" r="9"/><path d="m15.8 8.2-2.2 5.4-5.4 2.2 2.2-5.4z"/>',
  '<path d="m4 15 7-9 7-2-1 8-9 7-5 1zM11 6l6 6m-9 7 3-6"/><circle cx="12" cy="12" r="1"/>',
  '<path d="m4 13 5-4c3-5 7-6 11-6 0 4-1 8-6 11l-4 6-1-5zM4 17l-1 4 4-1"/><circle cx="15" cy="8" r="2"/>',
  '<path d="M4 9a8 8 0 1 1 0 7m0-12v5h5"/>'
];
export function glyph(i) {
  return `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${symbols[i]}</svg>`;
}

export function manifesto() {
  return `<section id="studio" class="manifesto" data-header="light"><div class="frame">
    <div class="section-label"><span>(01) Manifesto</span><span>Independent web studio · India</span></div>
    <h2 class="statement" data-ink>Good websites do more than look the part. They give people a <em>reason</em> to stay.</h2>
    <div class="manifesto-foot"><p>I’m Ben. I bring design and code together to make websites that feel like the people and businesses behind them.</p><div><small class="mono">Founded by</small><span>Ben Ramakrishnan</span></div></div>
    </div>${ticker()}</section>`;
}
export function serviceDeck() {
  return `<section id="services" class="scroll-sequence services-sequence" data-sequence="services" data-header="light" aria-label="Studio services"><div class="sequence-stage">
    <div class="deck-head"><h2 data-service-title>${services[0].title}</h2><div class="deck-counter"><small class="mono">(03) What I do</small><span><b>01</b> / 05</span></div></div>
    <div class="paper-stage" aria-hidden="true">${services[0].items.map((name, i) => `<div class="paper" style="--i:${i}"><small>Solonova Studio</small><div class="paper-pattern">${Array.from({ length: 9 }, () => '<i></i>').join('')}</div><b>${name}</b><em>Direction</em></div>`).join('')}</div>
    <div class="deck-bottom"><nav class="service-tabs" aria-label="Choose a service">${services.map((s, i) => `<a href="services/#${s.id}" data-service="${i}" aria-current="${i === 0 ? 'true' : 'false'}"><sup>0${i + 1}</sup> ${s.label}</a>`).join('')}</nav>
    <a class="action spectrum" href="#contact">Start a project ${arrow()}</a><div class="service-copy"><p>${services[0].intro}</p><small class="mono">${services[0].items.join(' · ')}</small></div></div>
    </div></section>`;
}
export function approach() {
  const icons = processSteps
    .map(
      ([label], i) =>
        `<button type="button" class="stage-key k${i}" data-stage="${i}" aria-label="Stage ${i + 1}, ${label}"><span class="stage-face">${glyph(i)}</span><span class="stage-label"><i>0${i + 1}</i> ${label}</span></button>`
    )
    .join('');
  return `<section id="process" class="scroll-sequence process-sequence" data-sequence="process" data-header="light" aria-labelledby="process-heading"><div class="sequence-stage">
    <div class="process-head"><small class="mono">(04) How I work</small><h2 id="process-heading">Five stages, <em>one</em> rhythm.</h2></div>
    <p class="process-sentence">We <span>${glyph(0)}</span> discover what matters, <span>${glyph(1)}</span> define the direction, <span>${glyph(2)}</span> create the site, <span>${glyph(3)}</span> bring it to the world and <span>${glyph(4)}</span> refine it together.</p>
    <div class="timeline-rig"><header class="mono"><span><i class="window-dots" aria-hidden="true"></i>solonova / process.timeline</span><span>05 stages</span></header><div class="stage-keys">${icons}</div><div class="time-track"><i></i></div></div>
    <div class="process-notes">${processSteps.map(([label, body, items], i) => `<article><small class="mono">Stage 0${i + 1} / 05</small><h3>${label}</h3><p>${body}</p><ul>${items.map(x => `<li>${x}</li>`).join('')}</ul></article>`).join('')}</div>
    </div></section>`;
}
const reasons = [
  [
    'One person from the first sketch to launch.',
    'You work directly with Ben. Design decisions carry through to the final code.',
    'direction'
  ],
  [
    'A site shaped around your business.',
    'A product launch, an online store, and a portfolio ask different things of their visitors. We start with what yours needs to do.',
    'stone'
  ],
  [
    'Clear scope and pricing.',
    'The INR estimator shows how features and sections affect fees and delivery. We confirm the scope and kickoff together.',
    'studio'
  ],
  [
    'Responsive by design.',
    'Each build includes checks for small screens, keyboard navigation, and page speed.',
    'camera'
  ],
  [
    'Ownership after launch.',
    'You receive the source code, Git history, and 14 days of post-launch support for the agreed build.',
    'object'
  ]
];
export function whyStudio() {
  return `<section class="why-section frame" id="why" data-header="light"><div class="section-label"><span>(05) Why Solonova</span><span>Creative × Technical</span></div>
    <h2 class="statement">One studio.<br>Every detail <em>connected.</em></h2>
    <div class="why-list">${reasons.map(([title, body, photo], i) => `<details data-photo="${photo}"><summary><small class="mono">0${i + 1}</small>${title}<span class="plus" aria-hidden="true"></span></summary><p>${body}</p></details>`).join('')}</div>
    <div class="why-preview" aria-hidden="true"></div></section>`;
}
export function servicesPage() {
  const names = services.map(s => `<a href="#${s.id}">${s.label}</a>`).join('');
  const chapters = services
    .map((s, i) => {
      const choices = services
        .map(
          (item, k) => `<div class="atlas-choice${k === i ? ' chapter-active' : ''}">
      <a href="#${item.id}"${k === i ? ' aria-current="location"' : ''}>${item.label}</a>
      ${
        k === i
          ? `<div class="atlas-detail"><h2 class="sr-only">${s.title}</h2>
        <ul>${s.items.map(x => `<li>${x}</li>`).join('')}</ul><a class="chapter-contact" href="../#contact">Start a project ${arrow()}</a></div>`
          : ''
      }
    </div>`
        )
        .join('');
      const words = s.line.split(' '),
        cut = Math.ceil(words.length * 0.46);
      const ending = [words.slice(0, cut).join(' '), words.slice(cut).join(' ')];
      return `<section class="atlas-chapter" id="${s.id}" aria-label="${s.title}" data-header="dark"><div class="atlas-scene">
      <div class="atlas-back"><img src="/reel/${s.image}-wide.webp" alt="" width="720" height="620" loading="lazy" decoding="async"></div>
      <div class="atlas-overlay"><nav aria-label="Service chapters from ${s.label}">${choices}</nav>
      <p class="atlas-quote"><span>${ending[0]} </span><span>${ending[1]}</span></p></div>
    </div></section>`;
    })
    .join('');
  return `<div class="services-atlas"><section class="atlas-opening frame" data-header="light"><h1 class="sr-only">Solonova studio services</h1>
    <nav class="atlas-index" aria-label="Service chapters">${names}</nav>
    <div class="atlas-intro"><div><small class="mono">Main areas</small>${services.map(s => `<a href="#${s.id}">${s.title}</a>`).join('')}</div><img src="/reel/camera-wide.webp" width="720" height="620" alt="Detail of a cinema camera in the studio"><p>Design and development in one independent studio. From your visual direction to the last launch check, you work with the same person.</p></div></section>
    <div class="atlas-run">${chapters}</div>
    <nav class="service-orbits" aria-label="Explore the five disciplines" data-header="dark"><div class="orbit-figure">
      ${services.map((item, i) => `<div class="service-orbit orbit-${i}"><a href="#${item.id}"><small class="mono">0${i + 1} / 05</small><span>${item.label}</span></a></div>`).join('')}
    </div></nav></div>`;
}
