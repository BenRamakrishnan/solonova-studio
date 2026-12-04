import { services } from '../data/studio.js';
import { paperStage } from './paper.js';

const clamp = x => Math.max(0, Math.min(1, x));
export function initSections(base) {
  const deck = document.querySelector('.services-sequence'),
    process = document.querySelector('.process-sequence');
  const pref = matchMedia('(prefers-reduced-motion: reduce)');
  const allowed = () => !pref.matches && !document.documentElement.classList.contains('motion-paused');
  const statement = document.querySelector('[data-ink]');
  const words = [];
  if (statement) {
    const walk = document.createTreeWalker(statement, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walk.nextNode()) nodes.push(walk.currentNode);
    for (const n of nodes) {
      const fragment = document.createDocumentFragment();
      for (const part of n.textContent.split(/(\s+)/)) {
        if (!part.trim()) {
          fragment.append(part);
          continue;
        }
        const word = document.createElement('span');
        word.className = 'word-ink';
        word.textContent = part;
        fragment.append(word);
        words.push(word);
      }
      n.replaceWith(fragment);
    }
  }
  const tabs = deck ? [...deck.querySelectorAll('[data-service]')] : [],
    keys = process ? [...process.querySelectorAll('[data-stage]')] : [];
  const tokens = process ? [...process.querySelectorAll('.process-sentence span')] : [];
  const posters = deck ? [...deck.querySelectorAll('.paper')] : [];
  let renderPaper;
  let currentService = -1,
    currentStage = -1,
    frame = 0,
    pinned = false;
  function selectService(i) {
    if (i === currentService || !deck) return;
    currentService = i;
    const s = services[i];
    deck.querySelector('[data-service-title]').textContent = s.title;
    deck.querySelector('.deck-counter b').textContent = '0' + (i + 1);
    deck.querySelector('.service-copy p').textContent = s.intro;
    deck.querySelector('.service-copy small').textContent = s.items.join(' · ');
    tabs.forEach((el, k) => el.setAttribute('aria-current', String(k === i)));
    posters.forEach((p, k) => {
      p.querySelector('b').textContent = s.items[k];
      p.querySelector('em').textContent = s.label;
    });
    deck.querySelector('.paper-stage').dataset.shape = String(i);
    renderPaper?.(i);
  }
  function selectStage(i) {
    if (i === currentStage || !process) return;
    currentStage = i;
    [...process.querySelectorAll('.process-notes article')].forEach((el, k) =>
      el.classList.toggle('current', k === i)
    );
    keys.forEach((el, k) => el.setAttribute('aria-current', String(k === i)));
  }
  function navigate(node, fraction, choose, index) {
    if (!pinned) {
      choose(index);
      return;
    }
    const bounds = node.getBoundingClientRect();
    window.scrollTo({
      top: scrollY + bounds.top + (bounds.height - innerHeight) * fraction,
      behavior: 'instant'
    });
    update();
  }
  tabs.forEach((tab, i) =>
    tab.addEventListener('click', e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      navigate(deck, i === 4 ? 0.992 : (i + 0.12) / 5, selectService, i);
    })
  );
  keys.forEach((key, i) =>
    key.addEventListener('click', () => navigate(process, 0.27 + i * 0.145 + 0.016, selectStage, i))
  );
  function portion(node) {
    const r = node.getBoundingClientRect();
    return clamp(-r.top / Math.max(1, r.height - innerHeight));
  }
  function update() {
    frame = 0;
    if (deck && pinned) selectService(Math.min(4, Math.floor(portion(deck) * 5)));
    if (process && pinned) {
      const t = portion(process),
        dock = 1 - clamp((t - 0.12) / 0.17),
        rig = clamp((t - 0.035) / 0.11);
      process.style.setProperty('--sentence', 1 - clamp((t - 0.04) / 0.1));
      process.style.setProperty('--rig', rig);
      process.style.setProperty('--rig-visibility', rig > 0 ? 'visible' : 'hidden');
      process.style.setProperty('--dock', dock);
      process.style.setProperty('--notes', clamp((t - 0.19) / 0.09));
      process.style.setProperty('--progress', clamp((t - 0.25) / 0.74) * 99 + '%');
      selectStage(Math.min(4, Math.floor(clamp((t - 0.25) / 0.74) * 5)));
      keys.forEach((key, i) => {
        if (t > 0.035 && t < 0.19) {
          const from = tokens[i].getBoundingClientRect(),
            to = key.parentElement.getBoundingClientRect(),
            w = key.offsetWidth;
          const x = from.left + from.width / 2 - (to.left + key.offsetLeft + w / 2),
            y = from.top + from.height / 2 - (to.top + w / 2);
          const q = 1 - clamp((t - 0.035) / 0.155);
          key.style.transform = `translate(${x * q}px,${y * q}px) scale(${1 - (1 - from.width / w) * q})`;
        } else key.style.transform = '';
      });
    }
    if (statement) {
      const r = statement.getBoundingClientRect();
      const t = allowed() ? clamp((innerHeight * 0.94 - r.top) / (innerHeight * 0.45 + r.height * 0.52)) : 1;
      words.forEach((word, i) =>
        word.style.setProperty('--ink-alpha', (0.57 + 0.43 * clamp(t * (words.length + 2) - i)).toFixed(2))
      );
    }
  }
  function queue() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  function configure() {
    pinned = allowed() && innerHeight > 600;
    for (const section of [deck, process]) {
      section?.classList.toggle('enhanced', pinned);
      section?.classList.toggle('manual', !pinned);
    }
    if (!pinned) {
      selectService(Math.max(0, currentService));
      selectStage(Math.max(0, currentStage));
    }
    update();
  }
  if (deck) {
    const stage = deck.querySelector('.paper-stage');
    const nearPaper = new IntersectionObserver(
      ([entry], observer) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        renderPaper = paperStage(stage, allowed, base);
        renderPaper(Math.max(0, currentService), false);
      },
      { rootMargin: '220px' }
    );
    nearPaper.observe(stage);
    selectService(0);
    selectStage(0);
    configure();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', configure);
    pref.addEventListener('change', configure);
    document.addEventListener('studio-motion', configure);
  }
  const preview = document.querySelector('.why-preview');
  if (preview) {
    for (const row of document.querySelectorAll('.why-list details')) {
      row.addEventListener('pointermove', e => {
        if (!allowed() || e.pointerType !== 'mouse') return;
        preview.style.backgroundImage = `url("${new URL('reel/' + row.dataset.photo + '-wide.webp', base).href}")`;
        preview.style.setProperty('--preview-x', Math.min(innerWidth - 230, e.clientX + 20) + 'px');
        preview.style.setProperty('--preview-y', Math.max(10, e.clientY - 105) + 'px');
        preview.classList.add('shown');
      });
      row.addEventListener('pointerleave', () => preview.classList.remove('shown'));
    }
  }
  const dissolves = [...document.querySelectorAll('[data-dissolve],.atlas-back')];
  const overlays = document.querySelectorAll('.gallery-interface template');
  if (overlays.length) {
    const hover = matchMedia('(hover: hover) and (pointer: fine)');
    const prepare = template => {
      if (!template.isConnected) return;
      template.replaceWith(template.content);
    };
    const nearby = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting || !hover.matches) continue;
          nearby.unobserve(entry.target);
          const template = entry.target.querySelector('template');
          if (template) prepare(template);
        }
      },
      { rootMargin: '180px' }
    );
    for (const template of overlays) {
      const picture = template.closest('.gallery-picture');
      nearby.observe(picture);
      picture.addEventListener(
        'pointerenter',
        event => {
          if (event.pointerType === 'mouse') prepare(template);
        },
        { passive: true }
      );
    }
  }
  const chapters = [...document.querySelectorAll('.atlas-chapter')];
  if (chapters.length) {
    let scheduled = 0;
    const drawChapters = () => {
      scheduled = 0;
      for (const chapter of chapters) {
        const rect = chapter.getBoundingClientRect();
        if (rect.top > innerHeight || rect.bottom < 0) continue;
        const progress = clamp((innerHeight - rect.top) / (rect.height + innerHeight));
        chapter.style.setProperty('--atlas-zoom', allowed() ? String(1.015 + 0.085 * progress) : '1');
        chapter.querySelector('nav a[href="#' + chapter.id + '"]')?.setAttribute('aria-current', 'location');
      }
    };
    window.addEventListener(
      'scroll',
      () => {
        if (!scheduled) scheduled = requestAnimationFrame(drawChapters);
      },
      { passive: true }
    );
    drawChapters();
  }
  if (dissolves.length && allowed()) {
    const observer = new IntersectionObserver(
      entries => {
        for (const entry of entries)
          if (entry.isIntersecting) {
            observer.unobserve(entry.target);
            if (allowed()) dissolve(entry.target, allowed);
          }
      },
      { threshold: 0.07 }
    );
    dissolves.forEach(n => observer.observe(n));
  }
}
function dissolve(node, allowed) {
  const c = document.createElement('canvas');
  c.setAttribute('aria-hidden', 'true');
  c.className = 'dissolve-layer';
  const g = c.getContext('2d');
  if (!g) return;
  const width = (c.width = 140),
    height = (c.height = Math.max(35, Math.round((140 * node.clientHeight) / Math.max(1, node.clientWidth))));
  node.append(c);
  g.fillStyle = '#09090b';
  g.fillRect(0, 0, width, height);
  const pixels = Array.from({ length: width * height }, (_, i) => i);
  for (let i = pixels.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pixels[i], pixels[j]] = [pixels[j], pixels[i]];
  }
  let last = 0;
  const start = performance.now();
  function tick(now) {
    const t = clamp((now - start) / 690);
    const target = Math.floor(pixels.length * t);
    for (; last < target; last++) {
      const p = pixels[last];
      g.clearRect(p % width, Math.floor(p / width), 1, 1);
    }
    if (t < 1 && allowed() && !document.hidden) requestAnimationFrame(tick);
    else c.remove();
  }
  requestAnimationFrame(tick);
}
