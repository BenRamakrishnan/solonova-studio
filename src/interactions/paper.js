import { services } from '../data/studio.js';

const palettes = [
  ['#f65a99', '#ffb46c', '#43dfcf', '#fd73aa', '#ffbd78'],
  ['#8662f9', '#ffbd6f', '#44d6c9', '#f871aa', '#ffb976'],
  ['#ffb366', '#865cf5', '#5edbcd', '#b8a2ff', '#22203b'],
  ['#ada2fe', '#5be3d2', '#ffae67', '#e77ba7', '#8f74f0'],
  ['#242137', '#9070f2', '#4cd9cb', '#25233c', '#a280fc']
];
const texturesByGroup = [
  [],
  [
    'showcase/strata-motion.webp',
    'showcase/velour-motion.webp',
    'showcase/lumina-motion.webp',
    'showcase/apex-motion.webp',
    'showcase/kroma-motion.webp'
  ],
  [
    'reel/silver-small.webp',
    'reel/object-small.webp',
    'reel/stone-small.webp',
    'reel/velour-small.webp',
    'reel/direction-small.webp'
  ],
  [],
  []
];
function poster(service, index, group, photo) {
  const canvas = document.createElement('canvas');
  canvas.width = 268;
  canvas.height = 370;
  const g = canvas.getContext('2d');
  const dark = (group === 4 && (index === 0 || index === 3)) || (group === 2 && index === 4);
  g.fillStyle = palettes[group][index];
  g.fillRect(0, 0, 268, 370);
  g.fillStyle = dark ? '#fff' : '#21162c';
  g.font = '500 10px "Geist Mono", monospace';
  g.fillText('SOLONOVA STUDIO', 16, 24);
  g.fillText(`0${group + 1}.${index + 1}`, 214, 24);
  const ink = dark ? '#ffffffbf' : '#282039bb';
  if (group === 1 || group === 2) {
    const commerce = group === 2,
      w = commerce ? 125 : 211,
      h = commerce ? 151 : 120,
      x = (268 - w) / 2,
      y = commerce ? 66 : 86;
    g.fillStyle = ink;
    g.fillRect(x - 3, y - 10, w + 6, h + 14);
    if (photo) {
      const ratio = Math.max(w / photo.naturalWidth, h / photo.naturalHeight);
      const sw = w / ratio,
        sh = h / ratio;
      g.drawImage(photo, (photo.naturalWidth - sw) / 2, (photo.naturalHeight - sh) / 2, sw, sh, x, y, w, h);
    } else {
      g.fillStyle = '#ffffff50';
      g.fillRect(x, y, w, h);
    }
    g.fillStyle = '#fff';
    g.fillRect(x + 2, y - 7, commerce ? 19 : 8, 2);
    g.fillStyle = ink;
    g.fillRect(x, y + h + 11, w * 0.59, 3);
    g.fillRect(x, y + h + 20, w * 0.35, 2);
  } else if (group === 3) {
    for (let j = 0; j < 4; j++) {
      const x = 40 + (j % 2) * 90,
        y = 79 + Math.floor(j / 2) * 77;
      g.fillStyle = j === index % 4 ? '#fff9' : '#29214432';
      g.beginPath();
      g.roundRect(x, y, 78, 56, 8);
      g.fill();
      g.fillStyle = ink;
      g.fillRect(x + 10, y + 12, 39, 4);
      g.fillRect(x + 10, y + 23, 22, 2);
      g.strokeStyle = ink;
      g.lineWidth = 2;
      g.strokeRect(x + 10, y + 34, 12, 9);
    }
  } else if (group === 4) {
    g.fillStyle = ink;
    g.fillRect(35, 234, 194, 2);
    for (let j = 0; j < 7; j++) {
      const h = 33 + j * 16 + Math.sin(j + index) * 11;
      g.fillStyle = (j + index) % 3 === 0 ? '#f783b8' : ink;
      g.fillRect(41 + j * 27, 233 - h, 18, h);
    }
  } else {
    for (let j = 0; j < 9; j++) {
      const x = 44 + (j % 3) * 52,
        y = 92 + Math.floor(j / 3) * 48;
      g.fillStyle = (j + index) % 4 === 0 ? '#7855f0' : '#24192d28';
      g.beginPath();
      g.roundRect(x, y, 46, 42, 5);
      g.fill();
    }
  }
  g.fillStyle = dark ? '#fff' : '#19152d';
  g.font = '650 26px Geist, sans-serif';
  const lines = [];
  let line = '';
  for (const word of service.items[index].toUpperCase().split(' ')) {
    const trial = line ? line + ' ' + word : word;
    if (line && g.measureText(trial).width > 237) {
      lines.push(line);
      line = word;
    } else line = trial;
  }
  lines.push(line);
  lines.forEach((s, i) => g.fillText(s, 15, 319 - (lines.length - i - 1) * 25, 239));
  g.font = 'italic 16px "Instrument Serif", Georgia';
  g.fillText(service.label, 16, 346);
  const light = g.createLinearGradient(0, 0, 268, 0);
  light.addColorStop(0, '#30283b18');
  light.addColorStop(0.32, '#ffffff09');
  light.addColorStop(0.72, '#ffffff21');
  light.addColorStop(1, '#231d401a');
  g.fillStyle = light;
  g.fillRect(0, 0, 268, 370);
  return canvas;
}

// Render narrow strips of each texture along a waving paper surface.
export function paperStage(node, motionAllowed, base) {
  const canvas = document.createElement('canvas');
  canvas.className = 'paper-canvas';
  const g = canvas.getContext('2d');
  if (!g || !g.roundRect) return () => {};
  const sheets = [...node.querySelectorAll('.paper')];
  node.append(canvas);
  let textures = [],
    group = 0,
    frame = 0,
    last = 0,
    start = 0,
    visible = false,
    width = 1,
    height = 1;
  const photos = new Map();
  let previousTextures = [];
  function loadPhotos() {
    for (const file of texturesByGroup[group]) {
      if (photos.has(file)) continue;
      const img = new Image();
      photos.set(file, null);
      img.onload = () => {
        photos.set(file, img);
        const index = texturesByGroup[group].indexOf(file);
        if (index >= 0 && textures.length) textures[index] = poster(services[group], index, group, img);
      };
      img.src = new URL(file, base).href;
    }
  }
  function draw(time) {
    const mobile = width < 730,
      pageWidth = Math.min(mobile ? width * 0.26 : width * 0.17, 270, height * 0.64);
    const pageHeight = pageWidth * 1.38,
      stride = mobile ? Math.min(pageWidth, (width - pageWidth) / 4) : pageWidth + width * 0.027;
    const transition = Math.min(1, Math.max(0, (time - start) / 710));
    g.clearRect(0, 0, width, height);
    for (const i of mobile ? [1, 3, 0, 4, 2] : [0, 1, 2, 3, 4]) {
      const phase = time * 0.00085 + i * 1.7;
      const cx = width / 2 + (i - 2) * stride,
        cy =
          height * (mobile ? 0.46 : 0.5) +
          (mobile && i % 2 ? pageHeight * 0.1 : 0) +
          Math.sin(phase) * pageHeight * 0.035;
      const theta = (i % 2 === 0 ? -0.085 : 0.075) + Math.sin(phase) * 0.028;
      const bend = pageWidth * 0.063 * Math.sin(phase + 0.37);
      const turn = Math.min(1, Math.max(0, transition * 1.4 - i * 0.075));
      const face = Math.max(0.027, Math.abs(Math.cos(turn * Math.PI)));
      const texture = turn < 0.5 && previousTextures[i] ? previousTextures[i] : textures[i];
      const curl = Math.sin(turn * Math.PI);
      g.save();
      g.translate(cx, cy - curl * pageHeight * 0.09);
      g.rotate(theta + curl * 0.09 * (i % 2 ? 1 : -1));
      g.scale(face, 1);
      const strips = 26,
        step = pageWidth / strips;
      for (let j = 0; j < strips; j++) {
        const k = j / strips,
          next = (j + 1) / strips;
        const offset = t => Math.sin(t * Math.PI * 1.35 + phase * 0.9) * bend;
        const skew = (offset(next) - offset(k)) / step;
        g.save();
        g.transform(1, skew, 0, 1, -pageWidth / 2 + j * step, -pageHeight / 2 + offset(k));
        g.drawImage(texture, k * 268, 0, 268 / strips + 0.25, 370, 0, 0, step + 0.65, pageHeight);
        if (curl > 0.02) {
          g.fillStyle = `rgba(31,16,46,${curl * (0.12 + 0.18 * k)})`;
          g.fillRect(0, 0, step + 0.65, pageHeight);
        }
        g.restore();
      }
      g.restore();
    }
  }
  function tick(time) {
    frame = 0;
    if (!visible || document.hidden || !motionAllowed() || document.querySelector('dialog[open]')) return;
    if (time - last > 39) {
      draw(time);
      last = time;
    }
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    frame = 0;
    const enabled = motionAllowed();
    canvas.hidden = !enabled;
    for (const el of sheets) el.style.visibility = enabled ? 'hidden' : '';
    if (enabled && visible && !document.hidden) {
      if (!textures.length)
        textures = Array.from({ length: 5 }, (_, i) =>
          poster(services[group], i, group, photos.get(texturesByGroup[group][i]))
        );
      loadPhotos();
      draw(performance.now());
      frame = requestAnimationFrame(tick);
    }
  }
  function choose(value, animate = true) {
    previousTextures = animate ? textures : [];
    group = value;
    textures = [];
    start = performance.now() - (animate ? 0 : 750);
    sync();
  }
  new ResizeObserver(() => {
    width = node.clientWidth;
    height = node.clientHeight;
    const dpr = Math.min(devicePixelRatio || 1, 1.45);
    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    sync();
  }).observe(node);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(node);
  for (const event of ['visibilitychange', 'studio-motion', 'studio-dialog'])
    document.addEventListener(event, sync);
  if (document.fonts.status !== 'loaded') document.fonts.ready.then(() => choose(group, false));
  return choose;
}
