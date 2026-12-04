import { motionAllowed } from './motion.js';

const clamp = value => Math.max(0, Math.min(1, value));

// Threshold an ordered field of grain: the leading edge resolves into progressively finer pixels.
export function grainReveal(node, { delay = 0, previousImage = null, duration = 750 } = {}) {
  if (!motionAllowed() || !node.clientWidth) return;
  node.querySelectorAll('.dissolve-layer').forEach(el => el.remove());
  const canvas = document.createElement('canvas');
  canvas.className = 'dissolve-layer';
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return;
  const w = (canvas.width = 164),
    h = (canvas.height = Math.min(290, Math.max(45, Math.round((w * node.clientHeight) / node.clientWidth))));
  if (previousImage?.naturalWidth) {
    const fit = Math.max(w / previousImage.naturalWidth, h / previousImage.naturalHeight);
    const sw = w / fit,
      sh = h / fit;
    ctx.filter = 'grayscale(1) brightness(.62)';
    ctx.drawImage(
      previousImage,
      (previousImage.naturalWidth - sw) / 2,
      (previousImage.naturalHeight - sh) / 2,
      sw,
      sh,
      0,
      0,
      w,
      h
    );
    ctx.filter = 'none';
  } else {
    ctx.fillStyle = '#09090b';
    ctx.fillRect(0, 0, w, h);
  }
  const buffer = ctx.getImageData(0, 0, w, h),
    buckets = Array.from({ length: 64 }, () => []);
  for (let p = 0; p < w * h; p++) {
    const band = (Math.floor(p / w) / h) * 0.39 + ((p % w) / w) * 0.055;
    buckets[Math.min(63, Math.floor(64 * (Math.random() * 0.55 + band)))].push(p * 4 + 3);
  }
  let filled = 0,
    last = -50;
  const start = performance.now() + delay;
  node.append(canvas);
  function draw(now) {
    if (!canvas.isConnected || !motionAllowed() || document.hidden) {
      canvas.remove();
      return;
    }
    const t = clamp((now - start) / duration);
    if (now - last > 30 && t > 0) {
      const target = Math.floor(64 * (1 - (1 - t) ** 1.36));
      while (filled < target) {
        for (const index of buckets[filled++]) buffer.data[index] = 0;
      }
      ctx.putImageData(buffer, 0, 0);
      last = now;
    }
    if (t >= 1) canvas.remove();
    else requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
}
export function initReveals(base) {
  const cards = [...document.querySelectorAll('[data-dissolve]')];
  const observer = new IntersectionObserver(
    entries => {
      for (const entry of entries)
        if (entry.isIntersecting) {
          observer.unobserve(entry.target);
          grainReveal(entry.target, { delay: (cards.indexOf(entry.target) % 3) * 90 });
        }
    },
    { threshold: 0.065 }
  );
  cards.forEach(card => observer.observe(card));
  const question = document.querySelector('.contact-question');
  if (question && motionAllowed()) {
    question.classList.add('awaiting-reveal');
    new IntersectionObserver(
      ([entry], o) => {
        if (entry.isIntersecting) {
          question.classList.remove('awaiting-reveal');
          question.classList.add('question-revealed');
          o.disconnect();
        }
      },
      { threshold: 0.17 }
    ).observe(question);
  }
  const preview = document.querySelector('.why-preview');
  if (!preview) return;
  let frame = 0,
    x = 0,
    y = 0,
    targetX = 0,
    targetY = 0,
    angle = 0,
    activeRow = null;
  function draw() {
    frame = 0;
    if (!activeRow) return;
    const dx = targetX - x;
    x += dx * 0.22;
    y += (targetY - y) * 0.22;
    angle += (-4 + Math.max(-6, Math.min(6, dx * 0.08)) - angle) * 0.18;
    preview.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${angle.toFixed(1)}deg)`;
    if (Math.abs(dx) + Math.abs(targetY - y) > 0.6) frame = requestAnimationFrame(draw);
  }
  function hide() {
    activeRow = null;
    preview.classList.remove('shown');
    cancelAnimationFrame(frame);
    frame = 0;
  }
  for (const row of document.querySelectorAll('.why-list details')) {
    row.addEventListener(
      'pointermove',
      e => {
        if (e.pointerType !== 'mouse' || !motionAllowed()) return;
        targetX = Math.max(6, Math.min(innerWidth - preview.offsetWidth - 10, e.clientX + 20));
        targetY = Math.max(
          8,
          Math.min(innerHeight - preview.offsetHeight - 8, e.clientY - preview.offsetHeight * 0.53)
        );
        if (row !== activeRow) {
          if (!activeRow) {
            x = targetX;
            y = targetY;
          }
          activeRow = row;
          preview.style.backgroundImage = `url("${new URL('reel/' + row.dataset.photo + '-wide.webp', base).href}")`;
          preview.classList.add('shown');
        }
        if (!frame) frame = requestAnimationFrame(draw);
      },
      { passive: true }
    );
    row.addEventListener('pointerleave', hide);
  }
  document.addEventListener('studio-motion', hide);
}
