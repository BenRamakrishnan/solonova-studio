import { initOrbit } from './interactions/orbit.js';
import { initBrief } from './interactions/brief.js';
import { initEstimate } from './interactions/estimate.js';

function initMenu() {
  const menu = document.querySelector('.small-nav');
  const toggle = menu.querySelector('summary');
  document.addEventListener('click', event => {
    if (!menu.open) return;
    if (!menu.contains(event.target) || event.target.closest('a')) menu.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) {
      menu.open = false;
      toggle.focus();
    }
  });
  window.matchMedia('(min-width: 701px)').addEventListener('change', () => { menu.open = false; });
}
function initWork() {
  const filter = document.querySelector('#work-filter');
  if (!filter) return;
  const list = document.querySelector('.work-list');
  const items = [...list.children];
  function filterWork() {
    let count = 0;
    for (const item of items) {
      item.hidden = filter.value !== 'all' && item.dataset.category !== filter.value;
      if (!item.hidden) count++;
    }
    list.classList.toggle('filtered', filter.value !== 'all');
    document.getElementById('filter-status').textContent = `${count} ${count === 1 ? 'study' : 'studies'} shown.`;
  }
  filter.addEventListener('change', filterWork);
  filterWork();
  filter.closest('.archive-tools').hidden = false;
}
initMenu();
initWork();
initBrief();
initEstimate();
initOrbit(document.querySelector('.orbit-stage'));
