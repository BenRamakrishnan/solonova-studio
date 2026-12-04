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

export function initReel(root, base) {
  if (!root) return;
  const cards = [...root.querySelectorAll('.film-card')];
  const meter = root.querySelector('.intro-meter b');
  const skyLayers = [root.querySelector('.sky-picture'), root.querySelector('.sky-shade')];
  const counterLayer = root.querySelector('.reel-intro');
  const field = root.querySelector('.reel-field');
  const cursor = root.querySelector('.reel-cursor');
  const skip = root.querySelector('.skip-intro');
  const pause = root.querySelector('.reel-pause');
  const play = root.querySelector('.reel-play');
  const viewer = root.querySelector('.film-viewer');
  const video = viewer.querySelector('video');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  let visited = false;
  try {
    visited = sessionStorage.getItem('solonova-film-entry') === '1';
  } catch {
    /* Storage is optional. */
  }
  // Preserve an already readable first screen if the enhancement arrives over a slow connection.
  const firstPaint = performance.getEntriesByName('first-contentful-paint')[0];
  const reading = firstPaint && performance.now() - firstPaint.startTime > 200;
  let intro = !visited && !reading && !preference.matches && !location.hash && !location.search;
  let paused = preference.matches,
    inView = true,
    frame = 0,
    last = 0,
    started = performance.now(),
    dialogOpen = false;
  let width = root.clientWidth,
    height = root.clientHeight,
    phase = -0.13,
    speed = 0,
    drift = 0;
  let press = null,
    moved = false,
    lastX = 0,
    clips = [];
  const normalSpeed = 0.000065;
  function available() {
    return inView && !document.hidden && !dialogOpen;
  }
  function request() {
    if (!frame && available() && (intro || !paused)) frame = requestAnimationFrame(tick);
  }
  function stop() {
    cancelAnimationFrame(frame);
    frame = last = 0;
    for (const clip of clips) clip.pause();
  }
  function finish() {
    intro = false;
    root.classList.remove('intro-active');
    for (const layer of [...skyLayers, counterLayer]) layer.style.removeProperty('opacity');
    skip.hidden = true;
    try {
      sessionStorage.setItem('solonova-film-entry', '1');
    } catch {
      /* Reloads still work. */
    }
  }
  function paint(flight, reveal = 1) {
    for (const [i, node] of cards.entries()) {
      const pose = reelPose(i, cards.length, phase, flight, width, height, drift);
      const shown =
        pose.visible &&
        i / cards.length <= reveal &&
        Math.abs(pose.x) < width / 2 + pose.scale * pose.stretch * 135;
      const visibility = shown ? 'visible' : 'hidden';
      if (node.style.visibility !== visibility) node.style.visibility = visibility;
      if (!shown) continue;
      node.style.zIndex = String(Math.round(500 + pose.depth * 100));
      node.style.transform = `translate(-50%,-50%) translate3d(${pose.x.toFixed(1)}px,${pose.y.toFixed(1)}px,0) scaleX(${pose.stretch.toFixed(3)}) rotate(${pose.roll.toFixed(1)}deg) perspective(600px) rotateY(${pose.yaw.toFixed(1)}deg) scale(${pose.scale.toFixed(3)})`;
    }
  }
  function tick(now) {
    frame = 0;
    if (!available()) return;
    if (last && now - last < (width <= 760 ? 32 : 20)) {
      request();
      return;
    }
    const dt = Math.min(48, now - (last || now));
    last = now;
    phase = (phase + dt * (normalSpeed + speed)) % TAU;
    speed *= 0.94;
    const elapsed = now - started;
    const flight = intro ? flightProgress(elapsed) : 1;
    if (intro) {
      if (flight > 0) {
        for (const layer of skyLayers) layer.style.opacity = flight.toFixed(3);
        counterLayer.style.opacity = (1 - flight).toFixed(3);
      }
      const percent = String(Math.round(clamp(elapsed / 1920) * 100)).padStart(3, '0');
      if (meter.textContent !== percent) meter.textContent = percent;
      if (flight >= 1) finish();
    }
    paint(flight, intro ? clamp(elapsed / 790 + 0.08) : 1);
    request();
  }
  function sync() {
    stop();
    dialogOpen = Boolean(document.querySelector('dialog[open]'));
    if (intro && (!inView || preference.matches)) finish();
    if (!intro) paint(1);
    if (available() && !paused) for (const clip of clips) clip.play().catch(() => {});
    request();
  }
  function setPaused(value) {
    paused = value;
    pause.setAttribute('aria-pressed', String(value));
    pause.textContent = value ? 'Resume motion' : 'Pause motion';
    document.documentElement.classList.toggle('motion-paused', value);
    document.dispatchEvent(new Event('studio-motion'));
    sync();
  }
  function startIntro() {
    intro = true;
    const startTime = (started = performance.now());
    meter.textContent = '000';
    root.classList.add('intro-active');
    skip.hidden = false;
    paint(0, 0.12);
    // Also complete an entry which opened in a background tab with throttled animation frames.
    window.setTimeout(() => {
      if (intro && started === startTime) {
        finish();
        paint(1);
        request();
      }
    }, 2200);
    request();
  }
  if (intro) startIntro();
  skip.addEventListener('click', () => {
    finish();
    paint(1);
    root.querySelector('.reel-actions a').focus({ preventScroll: true });
  });
  pause.hidden = play.hidden = false;
  pause.addEventListener('click', () => setPaused(!paused));
  preference.addEventListener('change', () => {
    if (intro) finish();
    setPaused(preference.matches);
  });
  function openFilm() {
    if (intro) return;
    viewer.showModal();
    document.dispatchEvent(new Event('studio-dialog'));
    video.src ||= new URL('reel/studio-film.mp4', base).href;
    video.play().catch(() => {});
  }
  play.addEventListener('click', openFilm);
  viewer.querySelector('[data-close]').addEventListener('click', () => viewer.close());
  viewer.querySelector('[data-replay]').addEventListener('click', () => {
    if (preference.matches) return;
    viewer.close();
    startIntro();
    skip.focus({ preventScroll: true });
  });
  viewer.addEventListener('close', () => {
    video.pause();
    document.dispatchEvent(new Event('studio-dialog'));
  });
  field.addEventListener('pointerdown', e => {
    press = e.clientX;
    lastX = e.clientX;
    moved = false;
  });
  field.addEventListener(
    'pointermove',
    e => {
      if (paused || intro) {
        cursor.classList.remove('shown');
        return;
      }
      const overCard = Boolean(e.target.closest('.film-card'));
      cursor.classList.toggle('shown', overCard && e.pointerType === 'mouse' && press === null);
      if (overCard && e.pointerType === 'mouse')
        cursor.style.transform = `translate(${e.clientX - field.getBoundingClientRect().left + 12}px,${e.clientY - field.getBoundingClientRect().top - 24}px)`;
      drift = e.clientY / Math.max(1, height) - 0.5;
      if (press !== null) {
        moved ||= Math.abs(e.clientX - press) > 6;
        phase += (e.clientX - lastX) * 0.0026;
      } else speed = Math.max(-0.00024, Math.min(0.00024, (e.clientX / width - 0.5) * 0.00031));
      lastX = e.clientX;
    },
    { passive: true }
  );
  field.addEventListener('pointerup', e => {
    if (press !== null && !moved && e.target.closest('.film-card')) openFilm();
    press = null;
  });
  for (const name of ['pointercancel', 'pointerleave'])
    field.addEventListener(name, () => {
      press = null;
      speed = 0;
      drift = 0;
      cursor.classList.remove('shown');
    });
  // A sticky cover can still intersect the viewport after the gallery covers it.
  function scrollCheck() {
    const active = window.scrollY < height * 0.98;
    if (active !== inView) {
      inView = active;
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
  document.addEventListener('visibilitychange', sync);
  document.addEventListener('studio-dialog', sync);
  setPaused(paused);
  function attachClips() {
    if (preference.matches || paused || !inView || navigator.connection?.saveData) return;
    for (const [shot, file] of [
      ['direction', 'design-loop'],
      ['silver', 'material-loop']
    ]) {
      const card = cards.find(item => item.dataset.shot === shot);
      const clip = document.createElement('video');
      clip.loop = clip.muted = clip.playsInline = true;
      clip.setAttribute('aria-hidden', 'true');
      clip.src = new URL('reel/' + file + '.mp4', base).href;
      clip.addEventListener('playing', () => clip.classList.add('ready'), { once: true });
      card.append(clip);
      clips.push(clip);
    }
    if (available() && !paused) for (const clip of clips) clip.play().catch(() => {});
  }
  // Initial frames and the document take priority over the optional moving thumbnails.
  window.setTimeout(attachClips, 3200);
}
