import { estimateScope, scopeBrief, budgetBand, whatsappUrl } from '../utils/scope.js';
import { formatPrice } from '../data/offers.js';
import { scrollToSection } from '../utils/scroll.js';

export function initEstimate() {
  const tool = document.getElementById('estimate-tool');
  if (!tool) return;
  const type = tool.querySelector('#calc-type');
  const sections = tool.querySelector('#calc-pages');
  const extras = [...tool.querySelectorAll('.calc-addon')];
  const priority = extras.find(input => input.hasAttribute('data-priority'));
  let previousBrief = '';

  function update() {
    const chosen = type.selectedOptions[0];
    const basePrice = Number(chosen.value), baseDays = Number(chosen.dataset.days);
    const spec = estimateScope({
      basePrice, baseDays, sections: sections.value, type: chosen.dataset.name,
      addons: extras.filter(input => input.checked).map(input => ({
        name: input.dataset.feature, price: Number(input.value), priority: input === priority
      }))
    });
    priority.disabled = spec.standardDays <= 2;
    if (priority.disabled) priority.checked = false;
    tool.querySelector('#priority-note').hidden = !priority.disabled;
    tool.querySelector('#calc-base-summary').textContent = `From ₹${formatPrice(basePrice)} for three sections and ${baseDays} business days.`;
    tool.querySelector('#page-count-val').value = spec.sections;
    sections.setAttribute('aria-valuetext', `${spec.sections} ${spec.sections === 1 ? 'section' : 'sections'}`);
    tool.querySelector('#calc-total-price').textContent = formatPrice(spec.total);
    tool.querySelector('#calc-total-days').textContent = `${spec.days} business days`;
    tool.querySelector('#scope-announcement').textContent = `Estimated fee ₹${formatPrice(spec.total)}. Estimated delivery ${spec.days} business days.`;
    tool.querySelector('#calc-whatsapp-btn').href = whatsappUrl(`Hi Solonova Studio, I’d like to discuss this estimate.\n\n${scopeBrief(spec)}`);
    return spec;
  }

  tool.addEventListener('input', update);
  tool.querySelector('#calc-lock-in-btn').addEventListener('click', () => {
    const spec = update();
    const field = document.getElementById('contact-message');
    const remaining = previousBrief && field.value.startsWith(previousBrief)
      ? field.value.slice(previousBrief.length).trim() : field.value.trim();
    previousBrief = scopeBrief(spec);
    field.value = previousBrief + (remaining ? '\n\n' + remaining : '');
    document.getElementById('contact-budget').value = budgetBand(spec.total);
    document.getElementById('contact-timeline').value = spec.days <= 2 ? '48h' : spec.days <= 7 ? '1week' : '2weeks';
    field.dispatchEvent(new Event('input', { bubbles: true }));
    document.getElementById('inquiry').open = true;
    scrollToSection('inquiry-form', 'contact-name');
  });
  update();
  tool.hidden = false;
}
