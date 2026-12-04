import { projectFilm } from './project-film.js';
import { motionAllowed } from './motion.js';
export function initArchive(base) {
  const root = document.querySelector('.archive-screen');
  if (!root) return;
  const entries = [...root.querySelectorAll('[data-entry]')],
    images = [...root.querySelectorAll('[data-preview]')];
  const filters = [...root.querySelectorAll('[data-filter]')];
  const viewer = root.querySelector('.study-viewer');
  const title = viewer.querySelector('h2'),
    caption = viewer.querySelector('.viewer-caption');
  const details = viewer.querySelector('[data-details]'),
    opener = root.querySelector('[data-open-study]');
  const list = root.querySelector('.index-list'),
    previewBox = root.querySelector('.index-images');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const wide = matchMedia('(min-width: 761px)');
  const copies = [];
  const presentation = projectFilm(base);
  let active = entries[0];
  let highlighted = null;
  function highlight(occurrence) {
    highlighted?.classList.remove('highlighted');
    occurrence.classList.add('highlighted');
    highlighted = occurrence;
  }
  function select(entry, occurrence = entry) {
    active = entry;
    highlight(occurrence);
    entries.forEach(el => el.setAttribute('aria-current', String(el === entry)));
    images.forEach(el => {
      el.hidden = el.dataset.preview !== entry.dataset.entry;
    });
    opener.href = entry.href;
    if (!viewer.open) presentation.show(previewBox, entry.dataset.entry);
  }
  function fill() {
    const i = entries.indexOf(active);
    title.textContent = active.querySelector('span').textContent;
    const img = images[i].cloneNode();
    img.hidden = false;
    img.loading = 'eager';
    viewer.querySelector('.viewer-image').replaceChildren(img);
    caption.querySelector('p').textContent = active.dataset.summary;
    caption.hidden = true;
    details.setAttribute('aria-expanded', 'false');
    viewer.querySelector('[data-read]').href = active.href;
    viewer.querySelector('[data-index]').textContent =
      String(i + 1).padStart(2, '0') + ' / ' + String(entries.length).padStart(2, '0');
  }
  function open(entry, changeUrl = true) {
    const entering = !viewer.open;
    select(entry);
    fill();
    if (entering) viewer.showModal();
    presentation.show(viewer.querySelector('.viewer-image'), entry.dataset.entry);
    if (entering && motionAllowed()) {
      const from = previewBox.getBoundingClientRect(),
        to = viewer.querySelector('.viewer-image').getBoundingClientRect();
      if (from.width && to.width)
        viewer.querySelector('.viewer-image').animate(
          [
            {
              transformOrigin: 'top left',
              transform: `translate(${from.left - to.left}px,${from.top - to.top}px) scale(${from.width / to.width},${from.height / to.height})`
            },
            { transformOrigin: 'top left', transform: 'none' }
          ],
          { duration: 390, easing: 'cubic-bezier(.16,1,.3,1)' }
        );
    }
    if (changeUrl) {
      const url = new URL(location.href);
      url.searchParams.set('p', entry.dataset.entry);
      history.replaceState(null, '', url);
    }
    document.dispatchEvent(new Event('studio-dialog'));
  }
  function next(dir) {
    const available = entries.filter(e => !e.hidden),
      i = available.indexOf(active);
    open(available[(Math.max(0, i) + dir + available.length) % available.length]);
  }
  for (const entry of entries) {
    entry.addEventListener('pointerenter', e => {
      if (e.pointerType === 'mouse') select(entry);
    });
    entry.addEventListener('focus', () => select(entry));
    entry.addEventListener('click', e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      open(entry);
    });
  }
  opener.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    open(active);
  });
  function updateRail() {
    for (const el of copies) el.remove();
    copies.length = 0;
    list.classList.remove('looping');
    list.scrollTop = 0;
    const options = entries.filter(el => !el.hidden);
    if (!wide.matches || !motionAllowed() || options.length < 3) {
      select(active);
      return;
    }
    const makeCopy = entry => {
      const el = entry.cloneNode(true);
      delete el.dataset.entry;
      el.dataset.copy = entry.dataset.entry;
      el.removeAttribute('aria-current');
      el.classList.remove('highlighted');
      el.setAttribute('aria-hidden', 'true');
      el.tabIndex = -1;
      el.addEventListener('pointerenter', () => select(entry, el));
      el.addEventListener('click', e => {
        if (e.ctrlKey || e.metaKey) return;
        e.preventDefault();
        open(entry);
      });
      copies.push(el);
      return el;
    };
    list.classList.add('looping');
    const groupHeight = options.reduce((sum, entry) => sum + entry.offsetHeight, 0);
    const banks = Math.ceil(list.clientHeight / Math.max(1, groupHeight)) + 1;
    for (let i = 0; i < banks; i++) {
      list.prepend(...options.map(makeCopy));
      list.append(...options.map(makeCopy));
    }
    list.scrollTop = options[0].offsetTop;
    select(active);
  }
  list.addEventListener(
    'scroll',
    () => {
      if (!copies.length) return;
      const available = entries.filter(el => !el.hidden),
        start = available[0].offsetTop;
      const span = available.reduce((sum, entry) => sum + entry.offsetHeight, 0);
      if (!span) return;
      if (list.scrollTop < start - span * 0.6) list.scrollTop += span;
      else if (list.scrollTop > start + span * 0.6) list.scrollTop -= span;
      const first = list.scrollTop - 1,
        last = first + list.clientHeight;
      const visible = el => el.offsetTop >= first && el.offsetTop + el.offsetHeight <= last;
      if (!visible(highlighted)) {
        const occurrence = [active, ...copies.filter(el => el.dataset.copy === active.dataset.entry)].find(
          visible
        );
        if (occurrence) highlight(occurrence);
      }
    },
    { passive: true }
  );
  wide.addEventListener('change', updateRail);
  reduced.addEventListener('change', updateRail);
  document.addEventListener('studio-motion', updateRail);
  updateRail();
  for (const b of filters)
    b.addEventListener('click', () => {
      filters.forEach(el => el.setAttribute('aria-pressed', String(el === b)));
      entries.forEach(el => {
        el.hidden = b.dataset.filter !== 'all' && b.dataset.filter !== el.dataset.category;
      });
      const available = entries.filter(el => !el.hidden);
      if (active.hidden) select(available[0]);
      updateRail();
      root.querySelector('[role=status]').textContent = available.length + ' studies shown.';
    });
  root.querySelector('.archive-filters').hidden = false;
  viewer.querySelector('[data-close]').addEventListener('click', () => viewer.close());
  viewer.querySelector('[data-next]').addEventListener('click', () => next(1));
  details.addEventListener('click', () => {
    caption.hidden = !caption.hidden;
    details.setAttribute('aria-expanded', String(!caption.hidden));
  });
  viewer.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      next(e.key === 'ArrowRight' ? 1 : -1);
    }
  });
  viewer.addEventListener('close', () => {
    const url = new URL(location.href);
    url.searchParams.delete('p');
    history.replaceState(null, '', url);
    active.focus({ preventScroll: true });
    presentation.show(previewBox, active.dataset.entry);
    document.dispatchEvent(new Event('studio-dialog'));
  });
  const selected = new URLSearchParams(location.search).get('p');
  const entry = entries.find(el => el.dataset.entry === selected);
  if (entry) open(entry, false);
}
