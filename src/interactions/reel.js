import { motionAllowed } from './motion.js';
const TAU = Math.PI * 2;
const mix = (a, b, t) => a + (b - a) * t;
const clamp = x => Math.max(0, Math.min(1, x));
export function flightProgress(elapsed) {
  const t = clamp((elapsed - 940) / 980);
  return t * t * (3 - 2 * t);
}

// Project the same images first around a tilted ring, then onto its inner wall.
export function reelPose(index, count, phase, flight, width, height, pointer = 0) {
  const angle = ((index / count) * TAU + phase) % TAU;
  const sin = Math.sin(angle),
    cos = Math.cos(angle);
  const radius = Math.min(Math.max(270, width * 0.3), height * 0.51);
  const perspective = Math.max(600, width * 0.8);
  const outerScale = perspective / (perspective - cos * radius * 0.8);
  const outerX = sin * radius * outerScale;
  const outerY = cos * radius * 0.49 * outerScale;
  const innerRadius = Math.max(510, width * 0.46);
  const innerScale = perspective / Math.max(perspective * 0.26, perspective - (1 - cos) * innerRadius);
  const arcWidth = 2 * innerRadius * Math.sin(Math.PI / count);
  const arcAngle = Math.atan2(sin, cos);
  // Unroll the inner wall gently so the gaps between neighboring portraits stay even at the edges.
  const wallX = innerRadius * arcAngle * (1 + 0.075 * arcAngle ** 2);
  const yaw = -sin * 49;
  const wallWidth = arcWidth * 0.93 * (1 + 0.225 * arcAngle ** 2);
  const widthScale = wallWidth / (arcWidth * innerScale * 0.89 * Math.cos((yaw * Math.PI) / 180));
  const card =
    width <= 760
      ? Math.max(108.8, Math.min(152, width * 0.315))
      : Math.max(113.6, Math.min(200, width * 0.106));
  const startScale = Math.max(0.47, ((radius * TAU) / count / card) * 0.92) * outerScale;
  return {
    x: mix(outerX * 0.956 + outerY * 0.292, wallX, flight),
    y: mix(outerY * 0.956 - outerX * 0.292, pointer * 8 + (1 - cos) * 3, flight),
    yaw: mix(sin * 62, yaw, flight),
    roll: mix(-16, 0, flight),
    scale: mix(startScale, ((innerScale * arcWidth) / card) * 0.89, flight),
    stretch: mix(1, widthScale, flight),
    depth: flight < 0.5 ? cos : 1 - cos,
    visible: flight < 0.98 || cos > -0.05
  };
}

// One hardware decoder supplies twelve moving portraits. Only visible cards are painted.
function portraitTexture(base) {
  let video,
    previous = -1;
  const surfaces = new WeakMap();
  function play() {
    if (navigator.connection?.saveData) return;
    if (!video) {
      video = document.createElement('video');
      video.muted = video.loop = video.playsInline = true;
      video.src = new URL('reel/portrait-wall.mp4', base).href;
    }
    video.play().catch(() => {});
  }
  function draw(card, slot, time) {
    if (!video || video.readyState < 2 || previous === time) return;
    let surface = surfaces.get(card);
    if (!surface) {
      const canvas = document.createElement('canvas');
      canvas.width = 144;
      canvas.height = 248;
      canvas.setAttribute('aria-hidden', 'true');
      const context = canvas.getContext('2d', { alpha: false });
      if (!context) return;
      surface = context;
      surfaces.set(card, context);
      card.insertBefore(canvas, card.querySelector('.shot-label'));
    }
    surface.drawImage(video, (slot % 4) * 144, Math.floor(slot / 4) * 248, 144, 248, 0, 0, 144, 248);
  }
  return {
    play,
    pause: () => video?.pause(),
    get time() {
      return video && video.readyState >= 2 ? Math.floor(video.currentTime * 20) : -1;
    },
    draw,
    finish: time => {
      previous = time;
    }
  };
}
export function initReel(root, base) {
  if (!root) return;
  const field = root.querySelector('.reel-field'),
    cards = [...field.querySelectorAll('.film-card')];
  const rolls = [...root.querySelectorAll('.digit-reel')],
    sky = root.querySelector('.sky-picture'),
    shade = root.querySelector('.sky-shade'),
    counter = root.querySelector('.reel-intro');
  const cursor = field.querySelector('.reel-cursor'),
    skip = root.querySelector('.skip-intro'),
    viewer = root.querySelector('.film-viewer'),
    video = viewer.querySelector('video');
  const texture = portraitTexture(base);
  let visited = false;
  try {
    visited = sessionStorage.getItem('solonova-film-entry') === '1';
  } catch {
    /* Optional storage. */
  }
  const firstPaint = performance.getEntriesByName('first-contentful-paint')[0];
  const alreadyReading = firstPaint && performance.now() - firstPaint.startTime > 200;
  let intro = false,
    started = 0,
    width = root.clientWidth,
    height = root.clientHeight;
  let phase = -0.13,
    inertia = 0,
    aim = 0,
    drift = 0,
    frame = 0,
    last = 0,
    inView = true,
    closed = true,
    mediaReady = false;
  let pointer = null,
    origin = 0,
    previousX = 0,
    dragged = false;
  function active() {
    return inView && !document.hidden && closed && motionAllowed();
  }
  function schedule() {
    if (!frame && active()) frame = requestAnimationFrame(tick);
  }
  function finish() {
    intro = false;
    root.classList.remove('intro-active');
    skip.hidden = true;
    field.disabled = false;
    for (const layer of [sky, shade, counter]) layer.style.removeProperty('opacity');
    try {
      sessionStorage.setItem('solonova-film-entry', '1');
    } catch {
      /* The current visit still works. */
    }
  }
  function paint(flight, reveal = 1) {
    const textureTime = !intro && active() ? texture.time : -1;
    for (const [i, card] of cards.entries()) {
      const pose = reelPose(i, cards.length, phase, flight, width, height, drift);
      const shown =
        pose.visible &&
        i / cards.length <= reveal &&
        Math.abs(pose.x) < width / 2 + pose.scale * pose.stretch * 135;
      const visibility = shown ? 'visible' : 'hidden';
      if (card.style.visibility !== visibility) card.style.visibility = visibility;
      if (!shown) continue;
      card.style.zIndex = String(Math.round(500 + pose.depth * 100));
      card.style.transform = `translate(-50%,-50%) translate3d(${pose.x.toFixed(1)}px,${pose.y.toFixed(1)}px,0) scaleX(${pose.stretch.toFixed(3)}) rotate(${pose.roll.toFixed(1)}deg) perspective(600px) rotateY(${pose.yaw.toFixed(1)}deg) scale(${pose.scale.toFixed(3)})`;
      if (textureTime >= 0) texture.draw(card, i % 12, textureTime);
    }
    texture.finish(textureTime);
  }
  function count(amount) {
    [100, 10, 1].forEach((divisor, i) => {
      const unit = Math.floor(amount / divisor) % 10;
      const roll = divisor === 1 ? amount % 1 : Math.max(0, (amount % divisor) - divisor + 1);
      rolls[i].style.transform = `translateY(-${(unit + roll).toFixed(3)}em)`;
    });
  }
  function tick(now) {
    frame = 0;
    if (!active()) return;
    if (last && now - last < (width <= 760 ? 32 : 20)) {
      schedule();
      return;
    }
    const dt = Math.min(50, now - (last || now));
    last = now;
    phase = (phase + dt * (0.000065 + aim + inertia)) % TAU;
    inertia *= Math.pow(0.9, dt / 16.67);
    const elapsed = now - started,
      flight = intro ? flightProgress(elapsed) : 1;
    if (intro) {
      for (const layer of [sky, shade]) layer.style.opacity = flight.toFixed(3);
      counter.style.opacity = (1 - flight).toFixed(3);
      count(clamp(elapsed / 1920) * 100);
      if (flight >= 1) finish();
    }
    paint(flight, intro ? clamp(elapsed / 790 + 0.05) : 1);
    schedule();
  }
  function sync() {
    cancelAnimationFrame(frame);
    frame = last = 0;
    texture.pause();
    closed = !document.querySelector('dialog[open]');
    root.classList.toggle('scene-awake', active());
    if (intro && (!inView || !motionAllowed())) finish();
    if (!intro) paint(1);
    if (active() && mediaReady) texture.play();
    schedule();
  }
  function startIntro() {
    intro = true;
    const start = (started = performance.now());
    count(0);
    root.classList.add('intro-active');
    field.disabled = true;
    skip.hidden = false;
    paint(0, 0.06);
    schedule();
    setTimeout(() => {
      if (intro && started === start) {
        finish();
        paint(1);
        schedule();
      }
    }, 2250);
  }
  function openFilm() {
    if (intro || viewer.open) return;
    viewer.showModal();
    document.dispatchEvent(new Event('studio-dialog'));
    video.src ||= new URL('reel/studio-film.mp4', base).href;
    video.play().catch(() => {});
  }
  field.disabled = false;
  if (!visited && !alreadyReading && motionAllowed() && !location.hash && !location.search) startIntro();
  skip.addEventListener('click', () => {
    finish();
    paint(1);
    field.focus({ preventScroll: true });
  });
  viewer.querySelector('[data-close]').addEventListener('click', () => viewer.close());
  viewer.querySelector('[data-replay]').addEventListener('click', () => {
    if (!motionAllowed()) return;
    viewer.close();
    startIntro();
    skip.focus({ preventScroll: true });
  });
  viewer.addEventListener('close', () => {
    video.pause();
    document.dispatchEvent(new Event('studio-dialog'));
  });
  field.addEventListener('click', e => {
    if (e.detail === 0 || (!dragged && e.target.closest('.film-card'))) openFilm();
  });
  field.addEventListener('pointerdown', e => {
    pointer = e.pointerId;
    previousX = origin = e.clientX;
    dragged = false;
  });
  field.addEventListener(
    'pointermove',
    e => {
      if (intro || !motionAllowed()) return;
      const onCard = Boolean(e.target.closest('.film-card')),
        mouse = e.pointerType === 'mouse';
      cursor.classList.toggle('shown', onCard && mouse && pointer === null);
      if (onCard && mouse)
        cursor.style.transform = `translate(${e.clientX + 12}px,${e.clientY - field.getBoundingClientRect().top - 23}px)`;
      drift = e.clientY / Math.max(1, height) - 0.5;
      if (mouse)
        sky.querySelector('img').style.translate =
          `${((e.clientX / width - 0.5) * 10).toFixed(1)}px ${(drift * 7).toFixed(1)}px`;
      if (pointer === e.pointerId) {
        const delta = e.clientX - previousX;
        dragged ||= Math.abs(e.clientX - origin) > 6;
        if (dragged) {
          field.setPointerCapture(e.pointerId);
          phase += delta * 0.0026;
          inertia = Math.max(-0.0014, Math.min(0.0014, delta * 0.000052));
        }
      } else if (mouse) aim = (e.clientX / width - 0.5) * 0.00028;
      previousX = e.clientX;
    },
    { passive: true }
  );
  function release(e) {
    pointer = null;
    if (field.hasPointerCapture(e.pointerId)) field.releasePointerCapture(e.pointerId);
  }
  field.addEventListener('pointerup', release);
  field.addEventListener('pointercancel', e => {
    dragged = true;
    release(e);
  });
  field.addEventListener('pointerleave', () => {
    cursor.classList.remove('shown');
    aim = drift = 0;
    sky.querySelector('img').style.removeProperty('translate');
  });
  function scrollCheck() {
    const visible = scrollY < height * 0.98;
    if (visible !== inView) {
      inView = visible;
      sync();
    }
  }
  window.addEventListener('scroll', scrollCheck, { passive: true });
  new ResizeObserver(() => {
    width = root.clientWidth;
    height = root.clientHeight;
    scrollCheck();
    if (!intro) paint(1);
  }).observe(root);
  for (const name of ['studio-dialog', 'studio-motion', 'visibilitychange'])
    document.addEventListener(name, sync);
  sync();
  setTimeout(() => {
    mediaReady = true;
    if (active()) texture.play();
  }, 3000);
}
