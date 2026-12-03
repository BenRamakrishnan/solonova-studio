// Pointer input anywhere on the cover tilts the sculpture. Idle covers schedule no frames.
export function initOrbit(stage) {
  if (!stage) return;
  const surface = stage.closest('.cover-frame') || stage;
  const plane = stage.querySelector('.orbit-plane');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;
  let pointerX = 0;
  let pointerY = 0;

  function reset() {
    cancelAnimationFrame(frame);
    frame = 0;
    plane.style.removeProperty('--tilt-x');
    plane.style.removeProperty('--tilt-y');
  }
  function paint() {
    frame = 0;
    const rect = surface.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const offset = (point, start, length) => Math.min(1, Math.max(-1, 2 * (point - start) / length - 1));
    const tiltX = -offset(pointerY, rect.top, rect.height) * 13;
    const tiltY = offset(pointerX, rect.left, rect.width) * 19;
    plane.style.setProperty('--tilt-x', tiltX.toFixed(2) + 'deg');
    plane.style.setProperty('--tilt-y', tiltY.toFixed(2) + 'deg');
  }
  function move(event) {
    if (reduced.matches || document.hidden) return;
    if (event.pointerType === 'touch' && (!event.buttons || !stage.contains(event.target))) return;
    pointerX = event.clientX;
    pointerY = event.clientY;
    if (!frame) frame = requestAnimationFrame(paint);
  }
  const resetEvents = ['pointerleave', 'pointercancel', 'pointerup'];
  surface.addEventListener('pointermove', move, { passive: true });
  for (const event of resetEvents) surface.addEventListener(event, reset);
  reduced.addEventListener('change', reset);
  document.addEventListener('visibilitychange', reset);
  return () => {
    reset();
    surface.removeEventListener('pointermove', move);
    for (const event of resetEvents) surface.removeEventListener(event, reset);
    reduced.removeEventListener('change', reset);
    document.removeEventListener('visibilitychange', reset);
  };
}
