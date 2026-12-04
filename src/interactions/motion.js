export function motionAllowed() {
  return (
    !matchMedia('(prefers-reduced-motion: reduce)').matches &&
    !document.documentElement.classList.contains('motion-paused')
  );
}

export function initMotionPreference() {
  const field = document.querySelector('[data-motion-preference]');
  const system = matchMedia('(prefers-reduced-motion: reduce)');
  if (!field) return;
  let chosen = false;
  try {
    chosen = localStorage.getItem('solonova-reduce-motion') === '1';
  } catch {
    /* Storage is optional. */
  }
  function apply() {
    document.documentElement.classList.toggle('motion-paused', chosen || system.matches);
    field.checked = chosen || system.matches;
    field.disabled = system.matches;
    document.dispatchEvent(new Event('studio-motion'));
  }
  field.addEventListener('change', () => {
    chosen = field.checked;
    try {
      localStorage.setItem('solonova-reduce-motion', chosen ? '1' : '0');
    } catch {
      /* The current visit still uses the choice. */
    }
    apply();
  });
  system.addEventListener('change', apply);
  apply();
}
