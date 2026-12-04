const preference = '(prefers-reduced-motion: reduce)';

export function motionAllowed() {
  return !matchMedia(preference).matches;
}

export function initMotionPreference() {
  const system = matchMedia(preference);
  function apply() {
    document.documentElement.classList.toggle('motion-paused', system.matches);
    document.dispatchEvent(new Event('studio-motion'));
  }
  system.addEventListener('change', apply);
  apply();
}
