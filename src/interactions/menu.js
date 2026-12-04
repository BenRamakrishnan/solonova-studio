import { motionAllowed } from './motion.js';

export function initMenu() {
  const menu = document.getElementById('site-menu'),
    toggle = document.querySelector('.menu-button');
  if (!menu || !toggle) return;
  const rows = [...menu.querySelectorAll('.menu-list a')],
    frames = [...menu.querySelectorAll('.menu-frames img')];
  let selected = 0,
    phase = 0,
    frame = 0,
    last = 0,
    pointer = 0,
    shift = 0;
  function select(index) {
    selected = index;
    rows.forEach((row, i) => row.classList.toggle('menu-active', i === index));
  }
  function draw(now) {
    frame = 0;
    if (!menu.open || document.hidden) return;
    if (last && now - last < 32 && motionAllowed()) {
      frame = requestAnimationFrame(draw);
      return;
    }
    const dt = Math.min(48, now - (last || now));
    last = now;
    if (motionAllowed()) {
      phase += dt * 0.000088;
      shift += (selected * 0.2 + pointer * 0.24 - shift) * 0.085;
    }
    const mobile = innerWidth < 761,
      w = menu.clientWidth,
      h = menu.clientHeight;
    const cx = w * (mobile ? 0.77 : 0.68),
      cy = h * (mobile ? 0.27 : 0.42),
      rx = w * (mobile ? 0.34 : 0.31),
      ry = h * (mobile ? 0.12 : 0.155);
    frames.forEach((img, i) => {
      const a = (i / frames.length) * Math.PI * 2 + phase + shift;
      const depth = (Math.sin(a) + 1) / 2;
      const u = Math.cos(a) * rx,
        v = Math.sin(a) * ry;
      const x = cx + u * 0.94 + v * 0.34,
        y = cy - u * 0.34 + v * 0.94 + (1 - depth) * h * 0.1;
      const scale = 0.32 + depth * 0.84,
        yaw = -Math.cos(a) * 68;
      img.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) translate(-50%,-50%) perspective(650px) rotate(-14deg) rotateY(${yaw.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
      img.style.opacity = String(0.15 + depth * 0.53);
      img.style.zIndex = String(Math.round(depth * 100));
    });
    if (motionAllowed()) frame = requestAnimationFrame(draw);
  }
  function start() {
    cancelAnimationFrame(frame);
    last = 0;
    if (menu.open && !document.hidden) draw(performance.now());
  }
  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    menu.showModal();
    toggle.setAttribute('aria-expanded', 'true');
    select(0);
    start();
    document.dispatchEvent(new Event('studio-dialog'));
  });
  menu.querySelector('[data-close]').addEventListener('click', () => menu.close());
  rows.forEach((row, i) => {
    row.addEventListener('pointerenter', () => select(i));
    row.addEventListener('focus', () => select(i));
  });
  menu.addEventListener(
    'pointermove',
    e => {
      pointer = e.clientX / Math.max(1, innerWidth) - 0.5;
    },
    { passive: true }
  );
  menu.addEventListener('click', e => {
    if (e.target.closest('a')) menu.close();
  });
  menu.addEventListener('close', () => {
    cancelAnimationFrame(frame);
    frame = 0;
    toggle.setAttribute('aria-expanded', 'false');
    document.dispatchEvent(new Event('studio-dialog'));
  });
  for (const type of ['visibilitychange', 'studio-motion']) document.addEventListener(type, start);
  window.addEventListener('resize', () => {
    if (menu.open) start();
  });
}
