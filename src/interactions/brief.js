import { whatsappUrl } from '../utils/contact.js';

export function initBrief() {
  const form = document.getElementById('inquiry-form');
  if (!form) return;
  const feedback = form.querySelector('#form-feedback');
  const fields = ['name', 'email', 'message'].map(key => ({
    key, input: form.elements.namedItem(key), error: document.getElementById(key + '-error')
  }));
  const selected = new URLSearchParams(location.search).get('study');
  const study = [...document.querySelectorAll('.site-footer a[href]')].find(link =>
    selected && new URL(link.href).pathname.endsWith('/work/' + encodeURIComponent(selected) + '/'));
  if (study && !form.elements.message.value) {
    form.elements.message.value = `I’d like to explore the direction of ${study.textContent} for my project.`;
  }
  function clear(field) {
    field.input.removeAttribute('aria-invalid');
    field.error.hidden = true;
    field.error.textContent = '';
  }
  form.addEventListener('input', event => {
    const field = fields.find(item => item.input === event.target);
    if (field) clear(field);
    feedback.hidden = true;
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    let firstInvalid;
    for (const field of fields) {
      clear(field);
      const text = field.input.value.trim();
      const problem = !text ? `Enter your ${field.key === 'message' ? 'project brief' : field.key}.`
        : field.key === 'email' && field.input.validity.typeMismatch ? 'Enter an email address such as name@example.com.' : '';
      if (problem) {
        field.error.textContent = problem;
        field.error.hidden = false;
        field.input.setAttribute('aria-invalid', 'true');
        firstInvalid ??= field.input;
      }
    }
    if (firstInvalid) {
      feedback.hidden = true;
      firstInvalid.focus();
      return;
    }
    const [name, email, message] = fields.map(field => field.input.value.trim());
    const selectedLabel = key => form.elements.namedItem(key).selectedOptions[0].textContent;
    const text = `Hi Solonova Studio, I’d like to discuss a project.\n\nName / brand: ${name}\nEmail: ${email}\nTimeline: ${selectedLabel('timeline')}\nBudget: ${selectedLabel('budget')}\n\n${message}`;
    const note = document.createElement('p');
    note.textContent = 'Your draft is ready. Review it in WhatsApp and send it when you’re ready.';
    const link = document.createElement('a');
    link.className = 'text-link';
    link.href = whatsappUrl(text);
    link.textContent = 'Open draft in WhatsApp';
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    feedback.replaceChildren(note, link);
    feedback.hidden = false;
    link.focus({ preventScroll: true });
  });
  form.hidden = false;
}
