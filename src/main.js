import { initGallery } from './interactions/gallery.js';
import { initAtlas } from './interactions/atlas.js';
import { initReveals } from './interactions/reveal.js';
import { initReel } from './interactions/reel.js';
import { initSections } from './interactions/sections.js';
import { initArchive } from './interactions/archive.js';
import { initEstimate } from './interactions/estimate.js';
import { initBrief } from './interactions/brief.js';
import { initMotionPreference } from './interactions/motion.js';
import { initMenu } from './interactions/menu.js';

const base = new URL(document.body.dataset.base || './', location.href);
initMotionPreference();
initMenu();

const header = document.querySelector('.site-header');
let frame = 0;
function headerTone() {
  frame = 0;
  const layer = document
    .elementsFromPoint(innerWidth * 0.52, Math.min(65, innerHeight * 0.25))
    .map(el => el.closest('[data-header]'))
    .find(Boolean);
  if (layer) header.dataset.tone = layer.dataset.header;
}
function requestTone() {
  if (!frame) frame = requestAnimationFrame(headerTone);
}
window.addEventListener('scroll', requestTone, { passive: true });
window.addEventListener('resize', requestTone);
function revealBooking() {
  const target = document.getElementById(location.hash.slice(1));
  if (target?.matches('.booking-tools details')) target.open = true;
  if (location.hash === '#contact' && new URLSearchParams(location.search).has('study')) {
    const inquiry = document.getElementById('inquiry');
    if (inquiry) inquiry.open = true;
  }
}
window.addEventListener('hashchange', revealBooking);
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const section = document.getElementById(a.hash.slice(1));
  if (section?.matches('.booking-tools details')) section.open = true;
});
revealBooking();
initReel(document.querySelector('.reel-cover'), base);
initBrief();
initEstimate();
initArchive(base);
initGallery(base);
initSections(base);
initAtlas();
initReveals(base);
requestTone();
