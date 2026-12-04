import { offers, extras, formatPrice } from '../data/offers.js';
import { estimateScope } from '../utils/scope.js';
import { inquiryUrl, studioContact } from '../utils/contact.js';
import { escapeHtml as e } from '../utils/html.js';
import { arrow, ticker } from './layout.js';

function estimator() {
  const initial = offers[1];
  const spec = estimateScope({
    type: initial.name,
    sections: 5,
    basePrice: initial.price,
    baseDays: initial.days
  });
  return `<section class="estimator" aria-labelledby="estimate-heading"><div class="frame">
    <div class="section-intro"><h2 id="estimate-heading">Price your project.</h2><p>Choose a starting point. Adjust the scope to see the fee and timeline in Indian rupees and business days.</p></div>
    <noscript><p>Website builds start at ₹14,999. <a href="#contact">Contact the studio for an estimate.</a></p></noscript>
    <div class="estimate-layout" id="estimate-tool" hidden>
      <div class="estimate-inputs">
        <div class="estimate-field"><label for="calc-type">What are we building?</label>
          <select id="calc-type">${offers.map((o, i) => `<option value="${o.price}" data-days="${o.days}" data-name="${e(o.name)}" ${i === 1 ? 'selected' : ''}>${e(o.name)}</option>`).join('')}</select>
          <small id="calc-base-summary">Includes three sections.</small></div>
        <div class="estimate-field"><div class="range-label"><label for="calc-pages">Sections</label><output for="calc-pages" id="page-count-val">5</output></div>
          <input type="range" id="calc-pages" aria-describedby="section-price" min="1" max="10" value="5" step="1">
          <small id="section-price">₹1,500 per section after the first three.</small></div>
        <fieldset class="extras"><legend>Additional features</legend>
          ${extras
            .map(
              x => `<label class="extra"><input type="checkbox" class="calc-addon" value="${x.price}" data-feature="${e(x.name)}" ${x.priority ? 'data-priority="true" aria-describedby="priority-note"' : ''}>
            <span>${e(x.name)}${x.priority ? ' <small>(up to 2 days faster)</small>' : ''}</span><span class="extra-price">+₹${formatPrice(x.price)}</span></label>`
            )
            .join('')}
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
  return `<section class="contact-area" id="contact" data-header="light"><div class="contact-rails" aria-hidden="true">${ticker(false, true)}${ticker(true, true)}</div><div class="frame">
    <small class="mono">(06) Let’s talk</small><h2 class="statement contact-question"><span><b>What are you</b></span> <span><em>building next?</em></span></h2>
    <div class="contact-lead"><div><p>Tell me what you’re making. We’ll find the right shape for its home on the web.</p><a class="contact-email" href="mailto:${studioContact.email}">${studioContact.email}</a></div>
    <a href="#inquiry" class="talk-orb mono">Start a brief ${arrow()}</a></div>
    <div class="booking-tools"><details id="calculator"><summary>Estimate your project <span class="plus" aria-hidden="true"></span></summary>${estimator()}</details>
    <details id="inquiry"><summary>Write a project brief <span class="plus" aria-hidden="true"></span></summary><div class="brief-columns"><div class="brief-aside"><p>Prefer a conversation?</p><a class="text-link" href="${e(inquiryUrl)}" target="_blank" rel="noopener">WhatsApp ${arrow()}</a><a class="text-link" href="tel:${studioContact.phone}">Call the studio ${arrow()}</a></div>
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
    </form></div></details>
    <details id="comparison"><summary>Booking &amp; delivery terms <span class="plus" aria-hidden="true"></span></summary><div class="terms-copy"><p>Focused sprints start at ₹14,999 and can begin with a two-day build. Timing depends on the agreed scope. Pay 50% at booking and 50% at verified launch via UPI, Razorpay, or bank transfer.</p><p>If the staging review link misses the agreed sprint window or the build fails the agreed specification, you receive a full refund. We confirm the terms before kickoff.</p><p>The handover includes the full source, Git history, and 14 days of post-launch warranty and revisions.</p></div></details>
    </div></div></section>`;
}
