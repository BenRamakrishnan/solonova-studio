import { motionAllowed } from './motion.js';
import { grainReveal } from './reveal.js';

export function initAtlas() {
  const run = document.querySelector('.atlas-run');
  if (!run) return;
  const chapters = [...run.querySelectorAll('.atlas-chapter')],
    orbits = document.querySelector('.service-orbits'),
    figure = orbits.querySelector('.orbit-figure');
  let current = -1,
    frame = 0,
    locked = false;
  function update() {
    frame = 0;
    const bounds = run.getBoundingClientRect(),
      h = innerHeight;
    const pin = motionAllowed() && h > 420 && bounds.top <= 1 && bounds.bottom >= h - 1;
    if (pin !== locked) {
      locked = pin;
      run.classList.toggle('atlas-locked', pin);
    }
    let index = 0;
    for (const [i, chapter] of chapters.entries())
      if (chapter.getBoundingClientRect().top < h * 0.13) index = i;
    if (index !== current) {
      const old = current;
      current = index;
      for (const [i, chapter] of chapters.entries()) {
        chapter.classList.toggle('chapter-on', i === index);
      }
      if (pin && old >= 0)
        grainReveal(chapters[index].querySelector('.atlas-back'), {
          previousImage: chapters[old].querySelector('img'),
          duration: 550
        });
    }
    const chapter = chapters[index],
      r = chapter.getBoundingClientRect();
    chapter.querySelector('.atlas-back img').style.transform = motionAllowed()
      ? `scale(${1.03 + 0.055 * Math.max(0, Math.min(1, -r.top / Math.max(1, r.height)))})`
      : 'none';
    const orbitBounds = orbits.getBoundingClientRect();
    if (orbitBounds.top < h && orbitBounds.bottom > 0) {
      const t = motionAllowed()
        ? Math.max(0, Math.min(1, (h - orbitBounds.top) / (h * 0.75 + orbitBounds.height * 0.15)))
        : 1;
      figure.style.setProperty('--orbit-entry', (1 - t).toFixed(3));
    }
  }
  const queue = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  document.addEventListener('studio-motion', update);
  // Focused chapter links remain predictable when a keyboard changes a selection.
  run.addEventListener('click', e => {
    const link = e.target.closest('a[href^="#"]');
    if (!link || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const target = document.getElementById(link.hash.slice(1));
    if (!chapters.includes(target)) return;
    e.preventDefault();
    history.pushState(null, '', link.hash);
    window.scrollTo({ top: scrollY + target.getBoundingClientRect().top, behavior: 'instant' });
    update();
    target.querySelector('.chapter-active>a').focus({ preventScroll: true });
  });
  update();
}
