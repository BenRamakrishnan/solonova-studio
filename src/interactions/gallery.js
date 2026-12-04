import { motionAllowed } from './motion.js';
import { projectFilm } from './project-film.js';

export function initGallery(base) {
  const gallery = document.querySelector('.work-list');
  if (!gallery) return;
  const film = projectFilm(base);
  let current = null,
    frame = 0,
    x = 0,
    y = 0,
    aimX = 0,
    aimY = 0;
  function draw() {
    frame = 0;
    if (!current) return;
    x += (aimX - x) * 0.23;
    y += (aimY - y) * 0.23;
    current.follower.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
    if (Math.abs(aimX - x) + Math.abs(aimY - y) > 0.5) frame = requestAnimationFrame(draw);
  }
  function position(e) {
    if (!current) return;
    const { follower, picture } = current;
    const r = picture.getBoundingClientRect(),
      w = follower.offsetWidth,
      h = follower.offsetHeight;
    aimX = Math.max(6, Math.min(r.width - w - 6, e ? e.clientX - r.left + 15 : r.width - w - 12));
    aimY = Math.max(6, Math.min(r.height - h - 6, e ? e.clientY - r.top - h * 0.52 : r.height - h - 12));
  }
  function clear() {
    if (!current) return;
    current.picture.classList.remove('has-follower');
    cancelAnimationFrame(frame);
    frame = 0;
    film.clear();
    current = null;
  }
  for (const card of gallery.querySelectorAll('[data-study]')) {
    const link = card.querySelector('a'),
      picture = card.querySelector('.gallery-picture'),
      follower = card.querySelector('.gallery-follower'),
      screen = follower.querySelector('.gallery-window');
    function show(e) {
      if (current?.picture === picture) return;
      clear();
      const template = screen.querySelector('template');
      if (template) template.replaceWith(template.content);
      current = { picture, follower };
      position(e);
      x = aimX;
      y = aimY;
      draw();
      picture.classList.add('has-follower');
      film.show(screen, card.dataset.study);
    }
    picture.addEventListener('pointerenter', e => {
      if (e.pointerType === 'mouse') show(e);
    });
    picture.addEventListener(
      'pointermove',
      e => {
        if (e.pointerType !== 'mouse' || !current || !motionAllowed()) return;
        position(e);
        if (!frame) frame = requestAnimationFrame(draw);
      },
      { passive: true }
    );
    picture.addEventListener('pointerleave', () => {
      if (current?.picture === picture) clear();
    });
    link.addEventListener('focus', () => {
      if (link.matches(':focus-visible')) show();
    });
    link.addEventListener('blur', () => {
      if (current?.picture === picture) clear();
    });
  }
  film.player.addEventListener('timeupdate', () => {
    if (current)
      current.follower.dataset.slide = String(
        Math.floor((film.player.currentTime / Math.max(1, film.player.duration)) * 3) || 0
      );
  });
  document.addEventListener('studio-motion', () => {
    if (current && !motionAllowed()) {
      position();
      x = aimX;
      y = aimY;
      draw();
    }
  });
}
