import { motionAllowed } from './motion.js';

// Keep the selected project playing as its preview expands into the viewer.
export function projectFilm(base) {
  const player = document.createElement('video');
  player.className = 'project-film';
  player.loop = player.muted = player.playsInline = true;
  player.setAttribute('aria-hidden', 'true');
  player.preload = 'none';
  let host = null,
    slug = '',
    loaded = '',
    visible = false;
  player.addEventListener('playing', () => player.classList.add('film-ready'));
  function sync() {
    const modal = document.querySelector('dialog[open]');
    if (
      !host ||
      !visible ||
      document.hidden ||
      !motionAllowed() ||
      navigator.connection?.saveData ||
      (modal && !modal.contains(host))
    ) {
      player.pause();
      player.classList.remove('film-ready');
      return;
    }
    if (loaded !== slug) {
      loaded = slug;
      player.classList.remove('film-ready');
      player.src = new URL('showcase/' + slug + '-film.mp4', base).href;
    }
    if (player.parentElement !== host) host.append(player);
    player.play().catch(() => {});
  }
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries)
      if (entry.target === host) {
        visible = entry.isIntersecting;
        sync();
      }
  });
  function show(nextHost, nextSlug) {
    if (host !== nextHost) {
      observer.disconnect();
      visible = false;
      host = nextHost;
      observer.observe(host);
    }
    slug = nextSlug;
    sync();
  }
  function clear() {
    observer.disconnect();
    host = null;
    visible = false;
    sync();
    player.remove();
  }
  for (const type of ['visibilitychange', 'studio-motion', 'studio-dialog'])
    document.addEventListener(type, sync);
  return { show, clear, player };
}
