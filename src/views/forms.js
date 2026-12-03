import { offers, extras, formatPrice } from '../data/offers.js';
import { estimateScope } from '../utils/scope.js';
import { inquiryUrl, studioContact } from '../utils/contact.js';
import { escapeHtml as e } from '../utils/html.js';
import { arrow } from './layout.js';

export function estimator() {
  const initial = offers[1];
  const spec = estimateScope({ type: initial.name, sections: 5, basePrice: initial.price, baseDays: initial.days });
  return `<section id="calculator" class="estimator section-space" aria-labelledby="estimate-heading"><div class="frame">
    <div class="section-intro"><h2 id="estimate-heading">Price your project.</h2><p>Choose a starting point. Adjust the scope to see the fee and timeline in Indian rupees and business days.</p></div>
    <noscript><p>Website builds start at ₹14,999. <a href="#contact">Contact the studio for an estimate.</a></p></noscript>
    <div class="estimate-layout" id="estimate-tool" hidden>
      <div class="estimate-inputs">
        <div class="estimate-field"><label for="calc-type">What are we building?</label>
          <select id="calc-type">${offers.map((o,i)=>`<option value="${o.price}" data-days="${o.days}" data-name="${e(o.name)}" ${i===1?'selected':''}>${e(o.name)}</option>`).join('')}</select>
          <small id="calc-base-summary">Includes three sections.</small></div>
        <div class="estimate-field"><div class="range-label"><label for="calc-pages">Sections</label><output for="calc-pages" id="page-count-val">5</output></div>
          <input type="range" id="calc-pages" aria-describedby="section-price" min="1" max="10" value="5" step="1">
          <small id="section-price">₹1,500 per section after the first three.</small></div>
        <fieldset class="extras"><legend>Additional features</legend>
          ${extras.map(x=>`<label class="extra"><input type="checkbox" class="calc-addon" value="${x.price}" data-feature="${e(x.name)}" ${x.priority ? 'data-priority="true" aria-describedby="priority-note"' : ''}>
            <span>${e(x.name)}${x.priority ? ' <small>(up to 2 days faster)</small>' : ''}</span><span class="extra-price">+₹${formatPrice(x.price)}</span></label>`).join('')}
          <small id="priority-note" hidden>This scope already has the shortest delivery window.</small>
        </fieldset>
      </div>
      <aside class="estimate-receipt" aria-labelledby="receipt-heading">
        <div class="receipt-top"><h3 id="receipt-heading">Your estimate</h3><span>INR</span></div>
        <p class="fee"><span class="currency-symbol">₹</span><span id="calc-total-price">${formatPrice(spec.total)}</span></p>
        <dl class="receipt-details"><div><dt>Delivery</dt><dd id="calc-total-days">${spec.days} business days</dd></div>
        <div><dt>Payment</dt><dd>50% to start, 50% at launch</dd></div>
        <div><dt>Handover</dt><dd>Full source &amp; Git history</dd></div></dl>
        <p class="receipt-note">We confirm the scope, integrations, and kickoff date together before booking.</p>
        <button class="action action-light" id="calc-lock-in-btn" type="button">Add to my brief ${arrow('down')}</button>
        <a class="text-link" id="calc-whatsapp-btn" href="${e(inquiryUrl)}" target="_blank" rel="noopener">Discuss on WhatsApp ${arrow()}</a>
        <p id="scope-announcement" class="sr-only" role="status"></p>
      </aside></div></div></section>`;
}

export function contact() {
  return `<section id="contact" class="contact section-space" aria-labelledby="contact-heading"><div class="frame contact-layout">
    <div class="contact-copy"><h2 id="contact-heading">Start a<br>project.</h2>
      <p>Share what you’re making and what the website needs to do. I’ll help you work out the next step.</p>
      <a class="contact-email" href="mailto:${studioContact.email}">${studioContact.email} ${arrow()}</a>
      <div class="direct-links"><a class="text-link" href="${e(inquiryUrl)}" target="_blank" rel="noopener">WhatsApp ${arrow()}</a>
      <a class="text-link" href="tel:${studioContact.phone}">Call the studio ${arrow()}</a></div>
    </div>
    <form id="inquiry-form" class="brief-form" hidden novalidate>
      <h3>Project brief</h3>
      <p>Create a private draft to review and send in WhatsApp.</p>
      <div class="field-pair">
        <div class="field"><label for="contact-name">Name or brand <span>(required)</span></label>
          <input id="contact-name" name="name" autocomplete="name" maxlength="150" required aria-describedby="name-error"><span id="name-error" class="field-error" hidden></span></div>
        <div class="field"><label for="contact-email">Email <span>(required)</span></label>
          <input id="contact-email" type="email" name="email" autocomplete="email" maxlength="254" required aria-describedby="email-error"><span id="email-error" class="field-error" hidden></span></div>
      </div>
      <div class="field-pair">
        <div class="field"><label for="contact-timeline">Ideal timeline</label><select id="contact-timeline" name="timeline">
          <option value="48h">48 hours</option><option value="1week" selected>1 week</option><option value="2weeks">2–3 weeks</option><option value="flexible">Flexible</option>
        </select></div><div class="field"><label for="contact-budget">Budget in INR</label><select id="contact-budget" name="budget">
          <option value="15k-25k">₹15,000–25,000</option><option value="25k-50k" selected>₹25,000–50,000</option><option value="50k-80k">₹50,000–80,000</option><option value="80k+">₹80,000+</option>
        </select></div>
      </div>
      <div class="field"><label for="contact-message">What do you have in mind? <span>(required)</span></label>
        <textarea id="contact-message" name="message" rows="3" maxlength="8000" required aria-describedby="message-error"></textarea><span id="message-error" class="field-error" hidden></span></div>
      <button type="submit" class="action action-dark">Prepare WhatsApp draft ${arrow('forward')}</button>
      <div id="form-feedback" class="form-feedback" role="status" hidden></div>
    </form>
  </div></section>`;
}
